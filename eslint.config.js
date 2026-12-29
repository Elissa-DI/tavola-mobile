const expo = require('eslint-config-expo/flat')

module.exports = [
  ...expo,
  { ignores: ['dist/*', '.expo/*', 'android/*', 'ios/*'] },
  // Named, because the plugin's own detection does not work with ESLint 10.
  { settings: { react: { version: '19.3' } } },
  {
    // Styling is Tailwind only. Animated values and map-like libraries are the exception.
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[object.name='StyleSheet'][property.name='create']",
          message: 'Use Tailwind classes (className) instead of StyleSheet.create.',
        },
      ],
    },
  },
]
