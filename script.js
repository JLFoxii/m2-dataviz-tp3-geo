const width = 720;
const height = 650;
const couleurAbsente = "#d6d9d6";
const couleurs = ["#edf8e9", "#bae4b3", "#74c476", "#31a354", "#006d2c"];
const color = d3.scaleQuantize().range(couleurs);
const format = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });

const svg = d3.select("#carte").append("svg")
  .attr("viewBox", [0, 0, width, height])
  .attr("role", "group")
  .attr("aria-label", "Carte des départements métropolitains");

const projection = d3.geoConicConformal()
  .center([2.454071, 46.279229])
  .scale(2800)
  .translate([width / 2, height / 2]);

const path = d3.geoPath().projection(projection);
const tooltip = d3.select("#tooltip");
let json;
let annees;
let anneeChoisie = "2011";
let domaineCommun;
let departementSurvole = null;

// On garde les codes comme du texte, notamment 01, 2A et 2B.
function codeDept(code) {
  return String(code).trim().toUpperCase().padStart(2, "0");
}

function tonnage(valeur) {
  if (valeur == null || String(valeur).trim() === "") return null;
  const nombre = parseFloat(String(valeur).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(nombre) && nombre >= 0 ? nombre : null;
}

function valeurDept(d, annee) {
  return d.properties.valeursParAnnee[annee] ?? null;
}

Promise.all([
  d3.json("data/departements.geojson"),
  d3.csv("data/dechets.csv")
]).then(([geo, data]) => {
  json = geo;

  // Filtrage DEEE et jointure par code département.
  const deee = data.filter(d => d.L_TYP_REG_DECHET === "DEEE");
  annees = [...new Set(deee.map(d => d.ANNEE))].sort();

  json.features.forEach(d => {
    d.properties.code = codeDept(d.properties.code);
    d.properties.valeursParAnnee = {};
  });

  deee.forEach(row => {
    const dept = json.features.find(d => d.properties.code === codeDept(row.C_DEPT));
    if (dept) dept.properties.valeursParAnnee[row.ANNEE] = tonnage(row.TONNAGE_T);
  });

  const valeurs = json.features.flatMap(d => annees.map(a => valeurDept(d, a)))
    .filter(v => v !== null);
  domaineCommun = d3.extent(valeurs);

  // On cadre le SVG autour de la carte sans changer la projection du TP.
  const [[x0, y0], [x1, y1]] = path.bounds(json);
  svg.attr("viewBox", [x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40]);

  d3.select("#slider")
    .attr("max", annees.length - 1)
    .property("value", annees.indexOf(anneeChoisie))
    .property("disabled", false)
    .on("input", function() {
      drawMap(annees[Number(this.value)]);
    });

  d3.select("#annees").selectAll("span")
    .data(annees).join("span").text(d => d);

  d3.select("#echelle").property("disabled", false)
    .on("change", () => drawMap(anneeChoisie));

  drawMap(anneeChoisie);
}).catch(error => {
  d3.select("#statut").attr("hidden", null).text("Erreur : impossible de charger les données.");
  console.error(error);
});

function drawMap(annee) {
  anneeChoisie = annee;
  const valeurs = json.features.map(d => valeurDept(d, annee)).filter(v => v !== null);
  const annuelle = d3.select("#echelle").property("value") === "annuelle";

  // Domaine commun pour comparer les années, ou domaine de l'année sélectionnée.
  color.domain(annuelle && valeurs.length ? d3.extent(valeurs) : domaineCommun);

  const departs = svg.selectAll("path.departement")
    .data(json.features, d => d.properties.code)
    .join("path")
    .attr("class", "departement")
    .attr("d", path)
    .attr("data-code", d => d.properties.code)
    .attr("data-tonnage", d => valeurDept(d, annee))
    .attr("tabindex", 0)
    .attr("aria-label", d => d.properties.nom + " : " + texteTonnage(valeurDept(d, annee)))
    .on("mouseover", function(event, d) {
      departementSurvole = d;
      d3.select(this).raise();
      afficherTooltip(event, d);
      afficherDetail(d);
    })
    .on("mousemove", placerTooltip)
    .on("mouseout", masquerTooltip)
    .on("focus", function(event, d) {
      departementSurvole = d;
      afficherDetail(d);
    })
    .on("blur", masquerTooltip);

  departs.interrupt().transition().duration(400)
    .style("fill", d => {
      const val = valeurDept(d, annee);
      return val === null ? couleurAbsente : color(val);
    });

  d3.select("#annee-label").text(annee);
  d3.select("#annees").selectAll("span").classed("active", d => d === annee);
  d3.select("#titre-bilan").text("En " + annee);
  d3.select("#total").text(format.format(d3.sum(valeurs)) + " t");
  d3.select("#couverture").text(valeurs.length + " / " + json.features.length + " départements renseignés");
  d3.select("#statut").text("").attr("hidden", true);
  dessinerLegende(annuelle);
  if (departementSurvole) {
    afficherDetail(departementSurvole);
    if (tooltip.style("visibility") === "visible") remplirTooltip(departementSurvole);
  }
}

function dessinerLegende(annuelle) {
  const classes = couleurs.map(c => ({ couleur: c, bornes: color.invertExtent(c) }));
  const lignes = d3.select("#legende").selectAll(".legend-row")
    .data(classes).join("div").attr("class", "legend-row");
  lignes.each(function(d, i) {
    const ligne = d3.select(this);
    ligne.selectAll("*").remove();
    ligne.append("span").style("background", d.couleur);
    // Les données ont deux décimales : le seuil est arrondi au centième supérieur.
    const bas = i === 0 ? d.bornes[0] : Math.ceil(d.bornes[0] * 100 - 1e-8) / 100;
    const haut = i === classes.length - 1 ? d.bornes[1] : Math.ceil(d.bornes[1] * 100 - 1e-8) / 100;
    const separateur = i === classes.length - 1 ? " à " : " à < ";
    ligne.append("div").text(format.format(bas) + separateur + format.format(haut));
  });
  d3.select("#note-echelle").text(annuelle
    ? "Bornes recalculées pour cette année."
    : "Même échelle de 2009 à 2021.");
}

function texteTonnage(val) {
  return val === null ? "Donnée absente" : format.format(val) + " t";
}

function afficherDetail(d) {
  const val = valeurDept(d, anneeChoisie);
  const debut = valeurDept(d, annees[0]);
  d3.select("#dept-nom").text(d.properties.nom + " (" + d.properties.code + ")");
  d3.select("#dept-tonnage").text(anneeChoisie + " : " + texteTonnage(val));
  const evolution = val !== null && debut !== null && debut !== 0
    ? (val - debut) / debut * 100 : null;
  d3.select("#dept-evolution").text(evolution === null || anneeChoisie === annees[0]
    ? "" : (evolution >= 0 ? "+" : "") + format.format(evolution) + " % depuis " + annees[0]);
}

function remplirTooltip(d) {
  tooltip.selectAll("*").remove();
  tooltip.append("strong").text(d.properties.nom + " (" + d.properties.code + ")");
  tooltip.append("div").text(anneeChoisie + " : " + texteTonnage(valeurDept(d, anneeChoisie)));
}

function afficherTooltip(event, d) {
  remplirTooltip(d);
  tooltip.style("visibility", "visible").style("opacity", 1).attr("aria-hidden", "false");
  placerTooltip(event);
}

function placerTooltip(event) {
  const rect = tooltip.node().getBoundingClientRect();
  let x = event.clientX + 12;
  let y = event.clientY + 12;
  if (x + rect.width > window.innerWidth) x = event.clientX - rect.width - 12;
  if (y + rect.height > window.innerHeight) y = event.clientY - rect.height - 12;
  tooltip.style("left", Math.max(0, x) + "px").style("top", Math.max(0, y) + "px");
}

function masquerTooltip() {
  tooltip.style("opacity", 0).style("visibility", "hidden").attr("aria-hidden", "true");
}
