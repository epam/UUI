const stylelint = require('stylelint');
const { RULE_NAMES } = require('../constants');

const { report, ruleMessages, validateOptions } = stylelint.utils;

const ruleName = RULE_NAMES.NO_START_END_IN_FLEX;
const messages = ruleMessages(ruleName, {
    rejected: (prop, value) => `Unexpected "${prop}: ${value}" in a flex container. Use "flex-${value}" instead (the "${value}" keyword has mixed support and makes Autoprefixer report a warning, which fails "CI=true" builds of Create React App projects).`,
});

const ALIGNMENT_PROP_REGEXP = /^(align|justify|place)-(items|content)$/;
const FLEX_DISPLAY_REGEXP = /(inline-)?flex/;
const REJECTED_VALUES = ['start', 'end'];

// Mirrors the check in Autoprefixer (lib/processor.js), which is what produces the warning.
function isInsideFlexContainer(decl) {
    return decl.parent.some((node) => node.type === 'decl' && node.prop === 'display' && FLEX_DISPLAY_REGEXP.test(node.value));
}

function rule(primaryOptions, _secondaryOptions, context) {
    return (root, result) => {
        const isRuleConfigValid = validateOptions(result, ruleName, { actual: primaryOptions });
        if (!isRuleConfigValid) {
            return;
        }

        root.walkDecls((decl) => {
            const value = decl.value.trim();
            if (!ALIGNMENT_PROP_REGEXP.test(decl.prop) || !REJECTED_VALUES.includes(value) || !isInsideFlexContainer(decl)) {
                return;
            }

            if (context && context.fix) {
                decl.value = `flex-${value}`;
                return;
            }

            report({
                message: messages.rejected(decl.prop, value),
                node: decl,
                word: value,
                result,
                ruleName,
            });
        });
    };
}

rule.ruleName = ruleName;
rule.messages = messages;
rule.meta = {
    url: 'https://github.com/epam/UUI',
    fixable: true,
};

module.exports = rule;
