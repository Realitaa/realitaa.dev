import type { SatteriProcessorOptions } from '@astrojs/markdown-satteri';

type HastPlugin = NonNullable<SatteriProcessorOptions['hastPlugins']>[number];

/**
 * Turns a Markdown image that has a title and a paragraph of its own into a figure, with the title
 * as its caption: `![alt](image.png "Caption")`.
 */
export const figurePlugin: HastPlugin = {
  name: 'figure',
  element: {
    filter: ['p'],
    visit(node) {
      const [image, ...rest] = node.children;
      if (rest.length > 0 || image?.type !== 'element' || image.tagName !== 'img') return;

      const { title, ...properties } = image.properties;
      if (typeof title !== 'string' || title === '') return;

      return {
        type: 'element',
        tagName: 'figure',
        properties: {},
        children: [
          { type: 'element', tagName: 'img', properties, children: [] },
          {
            type: 'element',
            tagName: 'figcaption',
            properties: {},
            children: [{ type: 'text', value: title }],
          },
        ],
      };
    },
  },
};
