/**
 * Libellés système utilisés par des Client Components (pages 404 et erreur) : module minimal
 * pour ne pas embarquer les dictionnaires complets dans le bundle client.
 */
import type { Locale } from './config'

type SystemLabels = {
  homeLabel: string
  notFound: { title: string; text: string; backHome: string; seeNews: string }
  error: { title: string; text: string; retry: string; backHome: string }
}

export const systemLabels: Record<Locale, SystemLabels> = {
  fr: {
    homeLabel: 'Accueil AJM',
    notFound: {
      title: 'Page introuvable',
      text: 'La page demandée n’existe pas ou n’est pas disponible dans cette langue.',
      backHome: 'Retour à l’accueil',
      seeNews: 'Voir toutes les actualités',
    },
    error: {
      title: 'Une erreur est survenue',
      text: 'La page n’a pas pu être affichée. Merci de réessayer.',
      retry: 'Réessayer',
      backHome: 'Retour à l’accueil',
    },
  },
  en: {
    homeLabel: 'AJM home',
    notFound: {
      title: 'Page not found',
      text: 'The requested page does not exist or is not available in this language.',
      backHome: 'Back to home',
      seeNews: 'See all news',
    },
    error: {
      title: 'An error occurred',
      text: 'The page could not be displayed. Please try again.',
      retry: 'Try again',
      backHome: 'Back to home',
    },
  },
  ar: {
    homeLabel: 'الصفحة الرئيسية لـ AJM',
    notFound: {
      title: 'الصفحة غير موجودة',
      text: 'الصفحة المطلوبة غير موجودة أو غير متاحة بهذه اللغة.',
      backHome: 'العودة إلى الصفحة الرئيسية',
      seeNews: 'عرض جميع الأخبار',
    },
    error: {
      title: 'حدث خطأ',
      text: 'تعذّر عرض الصفحة. يرجى المحاولة مرة أخرى.',
      retry: 'إعادة المحاولة',
      backHome: 'العودة إلى الصفحة الرئيسية',
    },
  },
  he: {
    homeLabel: 'דף הבית של AJM',
    notFound: {
      title: 'הדף לא נמצא',
      text: 'הדף המבוקש אינו קיים או אינו זמין בשפה זו.',
      backHome: 'חזרה לדף הבית',
      seeNews: 'לכל החדשות',
    },
    error: {
      title: 'אירעה שגיאה',
      text: 'לא ניתן היה להציג את הדף. נסו שוב.',
      retry: 'נסו שוב',
      backHome: 'חזרה לדף הבית',
    },
  },
}
