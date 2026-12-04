const babelRegister = require('@babel/register')
;(babelRegister.default || babelRegister)({
  extensions: ['.js', '.jsx'],
  ignore: [/node_modules/],
})

const { JSDOM } = require('jsdom')

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost/',
})
const { window } = dom

Object.getOwnPropertyNames(window).forEach((name) => {
  try {
    if (!(name in global)) global[name] = window[name]
  } catch (e) {
    // propriété non copiable : on l'ignore
  }
})

global.window = window
global.document = window.document
Object.defineProperty(global, 'navigator', { value: window.navigator, configurable: true })
global.Node = window.Node
global.Element = window.Element
global.HTMLElement = window.HTMLElement
global.getComputedStyle = window.getComputedStyle.bind(window)
global.MutationObserver = window.MutationObserver