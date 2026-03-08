const React = require('react');
const { View } = require('react-native');

// Renders a plain View that forwards testID so tests can assert on icon presence.
function MockIcon({ testID }) {
  return React.createElement(View, { testID });
}

const SETS = [
  'Ionicons', 'MaterialIcons', 'Feather', 'AntDesign',
  'FontAwesome', 'FontAwesome5', 'FontAwesome6',
  'Entypo', 'Octicons', 'EvilIcons', 'Foundation',
  'MaterialCommunityIcons', 'Fontisto', 'SimpleLineIcons', 'Zocial',
];

const exports = {};
SETS.forEach((name) => { exports[name] = MockIcon; });
module.exports = exports;
