'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';
import {
  assertSeoPageExists,
  deleteSeoRedirect,
  findMostSimilarSupplierText,
  renamePageSlug,
  resetSeoPage,
  saveSeoPage,
  setPageIndexChoice,
  setPageTaskStatus,
  type SeoPageInput,
} from '@/lib/admin/seo';
import { clearRedirectCache, SEO_CACHE_TAG, type SeoTaskStatus } from '@/lib/seo';
import { savePageFaqs } from '@/lib/admin/page-faqs';
import { FAQS_CACHE_TAG } from '@/lib/page-faqs';
import { uniqueValues } from '@/lib/compound-content';
import { QUALITY_THRESHOLDS } from '@/config/seo-quality';
import { saveSupplierContent, saveSupplierPage } from '@/lib/admin/supplier-content';
import {
  getGeneratedSupplierContent,
  getGeneratedSupplierPageSections,
  SUPPLIER_CONTENT_CACHE_TAG,
} from '@/lib/supplier-content-store';
import {
  SUPPLIER_SECTION_FIELDS,
  toSupplierPageSectionsOverride,
  type SupplierPageSections,
} from '@/lib/supplier-page-sections';
import {
  SUPPLIER_CONTENT_KEYS,
  supplierContentFieldName,
  toSupplierContentOverride,
  type SupplierContent,
} from '@/lib/supplier-content';

export interface SeoSaveState {
  error: string | null;
  fieldErrors: Partial<Record<string, string>>;
  /** Changes on every successful save, so the form can close itself. */
  savedAt: number | null;
  /**
   * Saved, but worth reading before closing: the About text is more than 70%
   * similar to another supplier's (B3), so the dialog stays open to show it.
   */
  warning?: string | null;
}

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Blank means "use the page's default", stored as null. */
const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} can be at most ${max} characters.`)
    .transform((value) => value || null);

const customHtml = (label: string) =>
  z
    .string()
    .max(20000, `${label} can be at most 20,000 characters.`)
    .transform((value) => value.trim() || null);

const seoFormSchema = z.object({
  path: z.string().regex(/^\/[a-z0-9/_-]*$/, 'Unknown page.'),
  kind: z.enum(['static', 'compound', 'supplier', 'guide', 'coupon', 'review']),
  slug: z.string().trim(),
  newSlug: z.string().trim().toLowerCase(),
  metaTitle: optionalText(200, 'Meta title'),
  metaDescription: optionalText(500, 'Meta description'),
  h1: optionalText(200, 'H1'),
  keywords: z.array(z.string().trim().max(80, 'Each keyword can be at most 80 characters.')).max(50, 'Up to 50 keywords.'),
  canonicalUrl: optionalText(500, 'Canonical URL').refine(
    (value) => value === null || /^(https?:\/\/|\/)/i.test(value),
    'Use a full https:// URL or a path starting with /.',
  ),
  ogImageUrl: optionalText(500, 'Social image URL').refine(
    (value) => value === null || /^https?:\/\//i.test(value),
    'Use a full https:// image URL.',
  ),
  robotsIndex: z.boolean(),
  robotsFollow: z.boolean(),
  readyToIndex: z.boolean(),
  indexChoice: z.enum(['', 'index', 'noindex']).transform((value) => (value === '' ? null : value === 'index')),
  headHtml: customHtml('Custom head code'),
  bodyHtml: customHtml('Custom HTML'),
});

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

/** Everything a slug rename or SEO edit can touch: page metadata, nav links, and the renamed row's caches. */
function revalidateSite() {
  // Middleware reads redirects from its own hand-rolled cache, which no
  // revalidateTag reaches, so a rename has to drop it explicitly.
  clearRedirectCache();
  revalidateTag(SEO_CACHE_TAG);
  revalidateTag('products');
  revalidateTag('suppliers');
  revalidateTag('offers');
  // Was missing: a guide rename moved the row (and, via rename_page_slug,
  // its FAQs) to a new slug, but without these the public site kept serving
  // the old slug's cached data for up to 5 minutes.
  revalidateTag('guides');
  // Which vendors have stored reviews is cached by slug; a supplier rename moves its reviews.
  revalidateTag('supplier-reviews');
  revalidateTag(FAQS_CACHE_TAG);
  revalidateTag(SUPPLIER_CONTENT_CACHE_TAG);
  revalidatePath('/', 'layout');
}

const SUPPLIER_TITLE_MAX = 200;
const SUPPLIER_BODY_MAX = 5000;

/**
 * The About / Why / vs-other-suppliers fields from the dialog, or null when the
 * form didn't include them (every non-supplier page). A field that is present
 * but blank is kept as '' and later stored as "use the generated text".
 */
function readSupplierContent(formData: FormData): { content: SupplierContent } | { error: string } | null {
  const field = (key: (typeof SUPPLIER_CONTENT_KEYS)[number], part: 'title' | 'body') => {
    const value = formData.get(supplierContentFieldName(key, part));
    return typeof value === 'string' ? value : null;
  };
  if (field('about', 'title') === null) return null;

  const content = {} as SupplierContent;
  for (const key of SUPPLIER_CONTENT_KEYS) {
    const title = field(key, 'title') ?? '';
    const body = field(key, 'body') ?? '';
    if (title.trim().length > SUPPLIER_TITLE_MAX) {
      return { error: `Supplier section titles can be at most ${SUPPLIER_TITLE_MAX} characters.` };
    }
    if (body.trim().length > SUPPLIER_BODY_MAX) {
      return { error: `Supplier section details can be at most ${SUPPLIER_BODY_MAX.toLocaleString('en-US')} characters.` };
    }
    content[key] = { title, body };
  }
  return { content };
}

const sectionFaqsSchema = z
  .array(
    z.object({
      question: z.string().max(SUPPLIER_TITLE_MAX * 2, 'Each FAQ question can be at most 400 characters.'),
      answer: z.string().max(SUPPLIER_BODY_MAX, `Each FAQ answer can be at most ${SUPPLIER_BODY_MAX.toLocaleString('en-US')} characters.`),
    }),
  )
  .max(50, 'That is more FAQs than one page should carry.');

/**
 * The intro, "Is {Name} legit?", market price and FAQ fields from the dialog,
 * or null when the form didn't include them (every non-supplier page).
 */
function readSupplierSections(formData: FormData): { sections: SupplierPageSections } | { error: string } | null {
  const field = (name: string) => {
    const value = formData.get(name);
    return typeof value === 'string' ? value : null;
  };
  const intro = field(SUPPLIER_SECTION_FIELDS.intro);
  if (intro === null) return null;

  const titles = [field(SUPPLIER_SECTION_FIELDS.legitTitle) ?? '', field(SUPPLIER_SECTION_FIELDS.marketTitle) ?? ''];
  const bodies = [intro, field(SUPPLIER_SECTION_FIELDS.legitBody) ?? '', field(SUPPLIER_SECTION_FIELDS.marketBody) ?? ''];
  if (titles.some((title) => title.trim().length > SUPPLIER_TITLE_MAX)) {
    return { error: `Supplier section titles can be at most ${SUPPLIER_TITLE_MAX} characters.` };
  }
  if (bodies.some((body) => body.trim().length > SUPPLIER_BODY_MAX)) {
    return { error: `Supplier section details can be at most ${SUPPLIER_BODY_MAX.toLocaleString('en-US')} characters.` };
  }

  let rawFaqs: unknown;
  try {
    rawFaqs = JSON.parse(field(SUPPLIER_SECTION_FIELDS.faqs) ?? '[]');
  } catch {
    return { error: 'The FAQs could not be read. Reload the page and try again.' };
  }
  const faqs = sectionFaqsSchema.safeParse(rawFaqs);
  if (!faqs.success) return { error: faqs.error.issues[0]?.message ?? 'Those FAQs could not be saved.' };
  if (faqs.data.some((faq) => (faq.question.trim() === '') !== (faq.answer.trim() === ''))) {
    return { error: 'Every FAQ needs both a question and an answer.' };
  }

  return {
    sections: {
      intro,
      legit: { title: titles[0]!, body: bodies[1]! },
      market: { title: titles[1]!, body: bodies[2]! },
      faqs: faqs.data,
    },
  };
}

function isDefaultInput(input: SeoPageInput): boolean {
  return (
    !input.metaTitle &&
    !input.metaDescription &&
    !input.h1 &&
    input.keywords.length === 0 &&
    !input.canonicalUrl &&
    !input.ogImageUrl &&
    input.robotsIndex &&
    input.robotsFollow &&
    !input.readyToIndex &&
    input.indexChoice === null &&
    !input.headHtml &&
    !input.bodyHtml
  );
}

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export async function saveSeoPageAction(_prevState: SeoSaveState, formData: FormData): Promise<SeoSaveState> {
  const parsed = seoFormSchema.safeParse({
    path: text(formData, 'path'),
    kind: text(formData, 'kind'),
    slug: text(formData, 'slug'),
    newSlug: text(formData, 'newSlug'),
    metaTitle: text(formData, 'metaTitle'),
    metaDescription: text(formData, 'metaDescription'),
    h1: text(formData, 'h1'),
    keywords: formData.getAll('keywords').filter((value): value is string => typeof value === 'string'),
    canonicalUrl: text(formData, 'canonicalUrl'),
    ogImageUrl: text(formData, 'ogImageUrl'),
    robotsIndex: formData.get('robotsIndex') === 'on',
    robotsFollow: formData.get('robotsFollow') === 'on',
    readyToIndex: formData.get('readyToIndex') === 'on',
    indexChoice: text(formData, 'indexChoice'),
    headHtml: text(formData, 'headHtml'),
    bodyHtml: text(formData, 'bodyHtml'),
  });

  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(
      Object.entries(parsed.error.flatten().fieldErrors).map(([field, messages]) => [field, messages?.[0] ?? 'Invalid value.']),
    );
    return { error: 'Please fix the highlighted fields.', fieldErrors, savedAt: null };
  }

  const form = parsed.data;
  const supplierContent = form.kind === 'supplier' ? readSupplierContent(formData) : null;
  if (supplierContent && 'error' in supplierContent) {
    return { error: supplierContent.error, fieldErrors: {}, savedAt: null };
  }
  const supplierSections = form.kind === 'supplier' ? readSupplierSections(formData) : null;
  if (supplierSections && 'error' in supplierSections) {
    return { error: supplierSections.error, fieldErrors: {}, savedAt: null };
  }
  const renamable = form.kind === 'compound' || form.kind === 'supplier' || form.kind === 'guide';
  const renaming = renamable && form.newSlug !== '' && form.newSlug !== form.slug;
  if (renaming && !SLUG_PATTERN.test(form.newSlug)) {
    return {
      error: 'Please fix the highlighted fields.',
      fieldErrors: { newSlug: 'Use lowercase letters, numbers and single hyphens, e.g. bpc-157.' },
      savedAt: null,
    };
  }

  const input: SeoPageInput = {
    metaTitle: form.metaTitle,
    metaDescription: form.metaDescription,
    h1: form.h1,
    keywords: uniqueValues(form.keywords),
    canonicalUrl: form.canonicalUrl,
    ogImageUrl: form.ogImageUrl,
    robotsIndex: form.robotsIndex,
    robotsFollow: form.robotsFollow,
    readyToIndex: form.readyToIndex,
    indexChoice: form.indexChoice,
    headHtml: form.headHtml,
    bodyHtml: form.bodyHtml,
  };

  let path = form.path;
  let renamed = false;
  let seoSaved = false;
  let warning: string | null = null;
  try {
    await assertSeoPageExists(form.kind, form.path);
    if (renaming && (form.kind === 'compound' || form.kind === 'supplier' || form.kind === 'guide')) {
      path = await renamePageSlug(form.kind, form.slug, form.newSlug);
      renamed = true;
    }
    if (isDefaultInput(input)) await resetSeoPage(path);
    else await saveSeoPage(path, input);
    seoSaved = true;
    if (supplierContent) {
      const slug = path.slice('/supplier/'.length);
      const generated = await getGeneratedSupplierContent(slug);
      if (!generated) throw new Error(`No supplier exists at ${path}.`);
      const override = toSupplierContentOverride(supplierContent.content, generated);
      if (supplierSections) {
        const generatedSections = await getGeneratedSupplierPageSections(slug);
        if (!generatedSections) throw new Error(`No supplier exists at ${path}.`);
        await saveSupplierPage(
          slug,
          override,
          toSupplierPageSectionsOverride(supplierSections.sections, generatedSections),
        );
      } else {
        await saveSupplierContent(slug, override);
      }
      warning = await duplicateAboutWarning(slug, override.about.body);
    }
  } catch (error) {
    // A rename or SEO save that succeeded is already live, so the page must
    // refresh even though a later step failed.
    if (renamed || seoSaved) revalidateSite();
    const message = messageOf(error, 'Failed to save SEO settings.');
    return {
      error: seoSaved
        ? `The SEO settings were saved, but the supplier page sections could not be: ${message}`
        : renamed
          ? `The slug was changed to ${path}, but the SEO settings could not be saved: ${message}`
          : message,
      fieldErrors: {},
      savedAt: null,
    };
  }

  revalidateSite();
  return { error: null, fieldErrors: {}, savedAt: Date.now(), warning };
}

/**
 * "This text is 82% similar to Purgo Labs": the B3 check, run by pg_trgm in
 * the database on every save of a supplier's own About text. The page is
 * flagged by the quality rules until the text is rewritten.
 */
async function duplicateAboutWarning(slug: string, aboutBody: string | null): Promise<string | null> {
  if (!aboutBody) return null;
  try {
    const closest = await findMostSimilarSupplierText('about', slug, aboutBody);
    if (!closest || closest.score <= QUALITY_THRESHOLDS.maxSimilarity) return null;
    return `Saved. This About text is ${Math.round(closest.score * 100)}% similar to ${closest.name}. The page fails the quality check until it is rewritten in this supplier's own terms.`;
  } catch (error) {
    // The save itself succeeded; a failed comparison is reported, not hidden.
    return `Saved, but the duplicate-text check could not run: ${messageOf(error, 'unknown error')}`;
  }
}

export async function resetSeoPageAction(path: string): Promise<{ error: string | null }> {
  try {
    await resetSeoPage(path);
  } catch (error) {
    return { error: messageOf(error, 'Failed to reset this page.') };
  }
  revalidateSite();
  return { error: null };
}

const TASK_STATUS_VALUES = ['needs-work', 'pending', 'done'] as const;

/** Workflow-status dropdown in the edit dialog: saved on its own, separate from the rest of the form. */
export async function setPageTaskStatusAction(
  path: string,
  taskStatus: SeoTaskStatus | null,
): Promise<{ error: string | null }> {
  if (taskStatus !== null && !TASK_STATUS_VALUES.includes(taskStatus)) {
    return { error: 'Invalid status.' };
  }
  try {
    await setPageTaskStatus(path, taskStatus);
  } catch (error) {
    return { error: messageOf(error, 'Failed to update this page’s status.') };
  }
  revalidateSite();
  return { error: null };
}

const pathSchema = z.string().regex(/^\/[a-z0-9/_-]*$/, 'Unknown page.');

/** The Index / Noindex button on a /admin/seo card: saved straight away, on its own. */
export async function setPageIndexChoiceAction(path: string, indexable: boolean): Promise<{ error: string | null }> {
  const parsedPath = pathSchema.safeParse(path);
  if (!parsedPath.success || typeof indexable !== 'boolean') return { error: 'Unknown page.' };
  try {
    await setPageIndexChoice(parsedPath.data, indexable);
  } catch (error) {
    return { error: messageOf(error, 'Failed to change this page’s indexing.') };
  }
  revalidateSite();
  return { error: null };
}

export async function deleteSeoRedirectAction(fromPath: string): Promise<{ error: string | null }> {
  try {
    await deleteSeoRedirect(fromPath);
  } catch (error) {
    return { error: messageOf(error, 'Failed to delete the redirect.') };
  }
  revalidateSite();
  return { error: null };
}

const faqInputSchema = z.object({
  path: z.string().min(1),
  faqs: z
    .array(
      z.object({
        question: z.string().trim().min(1, 'Every FAQ needs a question.'),
        answer: z.string().trim().min(1, 'Every FAQ needs an answer.'),
      }),
    )
    .max(50, 'That is more FAQs than one page should carry.'),
});

/**
 * Replaces a page's FAQ set. The editor always submits the whole list in its
 * current order, so this doubles as add, edit, delete and reorder.
 */
export async function savePageFaqsAction(input: {
  path: string;
  faqs: { question: string; answer: string }[];
}): Promise<{ error: string | null }> {
  const parsed = faqInputSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Those FAQs could not be saved.' };
  }

  try {
    await savePageFaqs(parsed.data.path, parsed.data.faqs);
  } catch (error) {
    return { error: messageOf(error, 'Failed to save these FAQs.') };
  }

  // The FAQ section and its JSON-LD both read the same cache tag, so one
  // revalidation updates the visible questions and the structured data together.
  revalidateTag(FAQS_CACHE_TAG);
  revalidateSite();
  return { error: null };
}

