// @ts-check

// One sidebar per module, each with its user guide and its technical guide.

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  accountants: [
    {
      type: 'category',
      label: 'Κονσόλα λογιστικού γραφείου',
      collapsible: false,
      items: ['accountants/user-guide', 'accountants/technical-guide'],
    },
  ],
  fieldService: [
    {
      type: 'category',
      label: 'Εργασίες πεδίου',
      collapsible: false,
      items: ['field-service/user-guide', 'field-service/technical-guide'],
    },
  ],
};

export default sidebars;
