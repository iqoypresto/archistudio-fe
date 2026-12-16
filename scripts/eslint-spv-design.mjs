const forbidden = /#[\da-f]{6}\b|\btext-\[\d[^\]]*\]|\brounded(?:-[tlbrxy])?-\[[^\]]*\]|\bfont-mono\b|\b(?:Inter|Plus Jakarta Sans|JetBrains Mono)\b/i;
export const spvDesignPlugin = {
  rules: {
    tokens: {
      meta: { type: "suggestion", schema: [], messages: { token: "Use SPV semantic tokens for colors, text sizes, radii and fonts." } },
      create(context) {
        function check(node, value) {
          if (typeof value === "string" && forbidden.test(value)) context.report({ node, messageId: "token" });
        }
        return {
          Literal: node => check(node, node.value),
          TemplateElement: node => check(node, node.value.raw),
        };
      },
    },
  },
};
