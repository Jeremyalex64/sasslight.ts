import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {createElement} from 'react'
import {schemaTypes} from './schemaTypes'
import {BlogBodyInput} from './components/BlogBodyInput'

export default defineConfig({
  name: 'default',
  title: 'sasslight2',

  projectId: 'uufsl4zl',
  dataset: 'production',

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Sasslight Content')
          .items([
            S.documentTypeListItem('niche').title('Niches'),
            S.documentTypeListItem('blog').title('Articles'),
            S.documentTypeListItem('affiliateProduct').title('Affiliate Products'),
          ]),
    }),
    visionTool(),
  ],

  form: {
    components: {
      input: (props) => {
        if (props.path.length !== 1 || props.path[0] !== 'content') {
          return props.renderDefault(props)
        }

        return createElement(BlogBodyInput, {
          value: props.value,
          renderDefault: () => props.renderDefault(props),
        })
      },
    },
  },

  schema: {
    types: schemaTypes,
  },
})
