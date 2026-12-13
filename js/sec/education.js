/* The education section. Registers itself on window.AKS.sections; js/app.js calls it with its slot and the helpers. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };
  AKS.sections.education = function (root, api) {
    root.innerHTML = '';
  };
})();
