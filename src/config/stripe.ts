import type { AccountBillingState, SubscriptionPlanOption } from '../types';

// Links de pagamento Stripe (substituir pelos links reais da tua conta Stripe)
export const STRIPE_LINK_MENSAL = 'https://buy.stripe.com/PLACEHOLDER_MENSAL';
export const STRIPE_LINK_ANUAL = 'https://buy.stripe.com/PLACEHOLDER_ANUAL';
export const STRIPE_LINK_AVULSO = 'https://buy.stripe.com/PLACEHOLDER_AVULSO';
export const STRIPE_PORTAL_LINK = 'https://billing.stripe.com/p/login/PLACEHOLDER_PORTAL';

export const SUPPORT_EMAIL = 'suporte@decifra.app';

// Mudar para true apenas em testes internos locais antes de publicar
export const MODO_TESTE = false;

export const FREE_ANALYSES_LIMIT = 2;

export function isStripeLinkConfigured(url: string): boolean {
  return Boolean(url) && !url.includes('PLACEHOLDER_');
}

export function getStripeLinkForOption(option: SubscriptionPlanOption): string {
  switch (option) {
    case 'anual':
      return STRIPE_LINK_ANUAL;
    case 'mensal':
      return STRIPE_LINK_MENSAL;
    case 'avulso':
      return STRIPE_LINK_AVULSO;
  }
}

export function buildStripeCheckoutUrl(
  baseUrl: string,
  uid: string,
  email?: string | null
): string {
  try {
    const url = new URL(baseUrl);
    if (uid) {
      url.searchParams.set('client_reference_id', uid);
    }
    if (email && email.trim()) {
      url.searchParams.set('prefilled_email', email.trim());
    }
    return url.toString();
  } catch {
    const sep = baseUrl.includes('?') ? '&' : '?';
    const params = new URLSearchParams();
    if (uid) params.set('client_reference_id', uid);
    if (email && email.trim()) params.set('prefilled_email', email.trim());
    const qs = params.toString();
    return qs ? `${baseUrl}${sep}${qs}` : baseUrl;
  }
}

export function canAnalyzeWithBilling(billing: AccountBillingState): boolean {
  if (billing.assinatura.ativa) return true;
  if (billing.analisesUsadas < FREE_ANALYSES_LIMIT) return true;
  if (billing.creditos > 0) return true;
  return false;
}
