/* Digital Impression: de achterkant van de hoofdkaart (het Digital Impression-scherm)
   wordt op gsm en tablet hergebruikt als eigen kaart in de ontzorgsectie. */
(() => {
  const lead = document.querySelector('.card--lead');
  if (lead) lead.dataset.site = 0;
  const space = document.getElementById('feelSpace');
  if (space) {
    const back = lead && lead.querySelector('.card__back');
    space.innerHTML = '<span class="mscr">' + (back ? back.outerHTML : '') + '</span>';
  }
})();
