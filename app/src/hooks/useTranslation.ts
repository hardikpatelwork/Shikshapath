import { useTranslation as useI18nextTranslation } from 'react-i18next';

export function useTranslation() {
    const { t, i18n } = useI18nextTranslation();

    return {
        t,
        language: i18n.language,
        changeLanguage: i18n.changeLanguage,
        isEnglish: i18n.language === 'en',
        isGujarati: i18n.language === 'gu',
    };
}
