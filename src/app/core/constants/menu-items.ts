/** Header and footer navigation: anchors of home page sections, in display order. */
export interface MenuItem {
  /** id of the section on the home page */
  fragment: string;
  /** i18n key of the label */
  labelKey: string;
}

export const MENU_ITEMS: MenuItem[] = [
  {fragment: 'services', labelKey: 'nav.services'},
  {fragment: 'process', labelKey: 'nav.process'},
  {fragment: 'pricing', labelKey: 'nav.pricing'},
];

/** id of the contact section (rendered by ContactFormComponent) */
export const CONTACT_FRAGMENT = 'contact';
