# Chemistry Engine (honest rules)
Graph model: atoms (element, charge, isotope), bonds (order 1/2/3, aromatic flag). Valence table per element/charge; octet/duet checks with clear fa/en explanations ("Oxygen wants 2 bonds — add one more").
Formula: Hill notation, molar mass, % composition, empirical formula. Naming: curated compound DB lookup by canonical graph hash; unknown = formula + "not in database yet" (never invent names/properties).
Reactions: curated reaction DB matched by reactant set; balancing via integer linear algebra; stoichiometry calculator; limiting reagent; yield.
States: temperature/pressure sliders drive particle sim + phase (solid/liquid/gas/plasma label) using known melting/boiling points where available.
Safety: hazard pictograms from data; dangerous combos show safety card, never instructions to make harmful substances.
Limits page in-app: rule-based + curated, not quantum; geometries are idealized (VSEPR shapes).
