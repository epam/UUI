const themeTokensValidation = require('./rules/themeTokensValidation');
const noStartEndInFlex = require('./rules/noStartEndInFlex');
const stylelint = require('stylelint');

const allRules = {
    [themeTokensValidation.ruleName]: themeTokensValidation,
    [noStartEndInFlex.ruleName]: noStartEndInFlex,
};

const rulesPlugins = Object.keys(allRules).map((ruleName) => {
    return stylelint.createPlugin(ruleName, allRules[ruleName]);
});

module.exports = rulesPlugins;
