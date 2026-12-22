import { merge } from "ts-deepmerge";

import {
  DEFAULT_REPLACEMENT_STYLE,
  getStylesheet,
} from "@worm/shared/src/replace/lib/style";
import { ReplacementStyle } from "@worm/types/src/replace";

import { selectors as s } from "../support/selectors";

import { searchAndReplace } from "./replace/lib";

const defaultReplacementStyle: ReplacementStyle = {
  ...DEFAULT_REPLACEMENT_STYLE,
  active: true,
};

function generateReplacementStyle(
  overrides: Partial<ReplacementStyle> = {}
): ReplacementStyle {
  return merge(defaultReplacementStyle, overrides);
}

describe("replacement style", () => {
  it("does not apply styles when feature is disabled", () => {
    const replacementStyle = generateReplacementStyle({ active: false });

    cy.visitMock({
      styleContents: getStylesheet(replacementStyle).textContent?.toString(),
      targetContents: "Lorem ipsum dolor",
    });

    s.target().then(($element) => {
      const target = $element.get(0);

      searchAndReplace(target, "ipsum", [], "sit", { replacementStyle });
      cy.wrap(target).within(() => {
        s.replacedText()
          .invoke("css", "background-color")
          .then((bgColor) => expect(bgColor).to.eq("rgba(0, 0, 0, 0)"));
        s.replacedText()
          .invoke("css", "color")
          .then((color) => expect(color).to.eq("rgb(0, 0, 0)"));
        s.replacedText()
          .invoke("css", "font-weight")
          .then((color) => expect(color).to.eq("400"));
        s.replacedText()
          .invoke("css", "text-decoration-line")
          .then((color) => expect(color).to.eq("none"));
      });
    });
  });

  it("applies styles when feature is enabled with default values", () => {
    const replacementStyle = generateReplacementStyle();

    cy.visitMock({
      styleContents: getStylesheet(replacementStyle).textContent?.toString(),
      targetContents: "Lorem ipsum dolor",
    });

    s.target().then(($element) => {
      const target = $element.get(0);

      searchAndReplace(target, "ipsum", [], "sit", { replacementStyle });
      cy.wrap(target).within(() => {
        s.replacedText()
          .invoke("css", "background-color")
          .then((bgColor) => expect(bgColor).to.eq("rgb(255, 215, 0)"));
        s.replacedText()
          .invoke("css", "color")
          .then((color) => expect(color).to.eq("rgb(0, 0, 0)"));
        s.replacedText()
          .invoke("css", "font-weight")
          .then((color) => expect(color).to.eq("400"));
        s.replacedText()
          .invoke("css", "text-decoration-line")
          .then((color) => expect(color).to.eq("none"));
      });
    });
  });

  it("applies styles when feature is enabled with custom values", () => {
    const replacementStyle = generateReplacementStyle({
      backgroundColor: "red",
      color: "blue",
      options: [
        "backgroundColor",
        "bold",
        "color",
        "italic",
        "strikethrough",
        "underline",
      ],
    });

    cy.visitMock({
      styleContents: getStylesheet(replacementStyle).textContent?.toString(),
      targetContents: "Lorem ipsum dolor",
    });

    s.target().then(($element) => {
      const target = $element.get(0);

      searchAndReplace(target, "ipsum", [], "sit", { replacementStyle });
      cy.wrap(target).within(() => {
        s.replacedText()
          .invoke("css", "background-color")
          .then((bgColor) => expect(bgColor).to.eq("rgb(255, 0, 0)"));
        s.replacedText()
          .invoke("css", "color")
          .then((color) => expect(color).to.eq("rgb(0, 0, 255)"));
        s.replacedText()
          .invoke("css", "font-weight")
          .then((color) => expect(color).to.eq("700"));
        s.replacedText()
          .invoke("css", "text-decoration-line")
          .then((color) => expect(color).to.eq("underline line-through"));
      });
    });
  });
});
