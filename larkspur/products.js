/* Larkspur Supply catalogue: one data file, rendered by product.html. Prices are the day-1 prices; the run sheet moves them. */
(function(){
var S1=["One size"],C=function(){return Array.prototype.slice.call(arguments)};
function P(id,name,cat,price,sizes,colours,desc,extra){var o={id:id,name:name,cat:cat,price:price,sizes:sizes,colours:colours,desc:desc};if(extra)for(var k in extra)o[k]=extra[k];return o}
window.LS_PRODUCTS=[
P("lamp-walnut","Walnut desk lamp","Lighting",72,C("Small (14 in)","Large (18 in)"),C("Walnut","Walnut and brass"),"Turned walnut base, linen shade, dimmable LED bulb included.",{drop:{day:3,price:54}}),
P("lamp-brass-floor","Brass floor lamp","Lighting",148,C("60 in","68 in"),C("Brass","Matte black"),"Arc-free column lamp with a weighted base and foot switch."),
P("lamp-ceramic-table","Ceramic table lamp","Lighting",64,C("Medium","Tall"),C("Chalk","Moss","Clay"),"Hand-glazed base with a drum shade."),
P("pendant-paper","Paper pendant light","Lighting",89,C("16 in","24 in"),C("White","Natural"),"Folded paper shade with a 6 ft cord and ceiling canopy."),
P("light-clip-reading","Clip reading light","Lighting",38,S1,C("White","Black"),"Rechargeable clip light with three brightness levels."),
P("chair-oak","Oak dining chair","Seating",340,C("Standard","Counter height"),C("Natural oak","Smoked oak"),"Solid oak frame with a woven seat. Assembled.",{drop:{day:3,price:300}}),
P("stool-bar","Oak bar stool","Seating",120,C("24 in","30 in"),C("Natural oak","Black stain"),"Footrest ring, felt-lined feet."),
P("chair-lounge","Wool lounge chair","Seating",520,S1,C("Oat","Charcoal","Rust"),"Deep seat, wool blend cover, beech legs."),
P("bench-entry","Entryway bench","Seating",210,C("36 in","48 in"),C("Natural oak","Walnut"),"Slim bench with a shoe shelf underneath."),
P("cushion-floor","Floor cushion","Seating",58,C("24 in","30 in"),C("Oat","Indigo","Sage"),"Washable cotton cover, shredded foam fill."),
P("table-side-oak","Oak side table","Tables",128,C("Small (16 in)","Medium (20 in)"),C("Natural oak","Black stain"),"Round solid oak side table with a low shelf."),
P("table-coffee","Oak coffee table","Tables",395,C("40 in","48 in"),C("Natural oak","Smoked oak"),"Rounded corners, oil finish."),
P("desk-writing","Writing desk","Tables",460,C("42 in","54 in"),C("Walnut","White oak"),"One drawer, cable grommet."),
P("tables-nesting","Nesting tables, set of two","Tables",215,S1,C("Walnut","Black stain"),"Stack away when not needed."),
P("console-slim","Slim console table","Tables",330,C("48 in","60 in"),C("Natural oak","Black stain"),"Narrow console for hallways."),
P("bookcase-tall","Tall bookcase","Storage",285,C("5 shelf","6 shelf"),C("Natural oak","White"),"Adjustable shelves, wall anchor included."),
P("shelf-wall","Wall shelf","Storage",79,C("24 in","36 in"),C("Natural oak","Black"),"Hidden brackets, holds 40 lb."),
P("basket-seagrass","Seagrass basket","Storage",36,C("Small","Medium","Large"),C("Natural"),"Hand-woven with cotton handles."),
P("rail-hooks","Hook rail","Storage",42,C("3 hook","5 hook"),C("Oak","Brass"),"Wall rail with solid hooks."),
P("bench-storage","Storage bench","Storage",175,C("36 in","48 in"),C("Oat","Charcoal"),"Upholstered lid, lined interior."),
P("rack-shoe","Shoe rack","Storage",68,C("2 tier","3 tier"),C("Bamboo","Black"),"Holds six to nine pairs."),
P("throw-linen","Linen throw","Textiles",84,C("50 x 70 in","60 x 80 in"),C("Oat","Sage","Rust"),"Stone-washed linen with a fringed edge."),
P("pillow-cover","Linen pillow cover","Textiles",32,C("18 in","20 in","22 in"),C("Oat","Indigo","Rust","Sage"),"Envelope back, cover only."),
P("rug-wool","Flatweave wool rug","Textiles",260,C("5 x 8 ft","8 x 10 ft"),C("Oat stripe","Indigo stripe"),"Reversible, non-slip pad sold separately."),
P("curtains-linen","Linen curtains, pair","Textiles",96,C("84 in","96 in"),C("Oat","White"),"Rod pocket and tab top."),
P("blanket-cotton","Waffle cotton blanket","Textiles",110,C("Twin","Queen","King"),C("Oat","Slate"),"Lightweight, washes soft."),
P("runner-table","Table runner","Textiles",28,C("72 in","90 in"),C("Oat","Rust"),"Cotton, hemmed edges."),
P("board-cutting","Walnut cutting board","Kitchen",54,C("12 in","16 in"),C("Walnut"),"End-grain board with juice groove."),
P("mugs-ceramic","Ceramic mug set of four","Kitchen",46,S1,C("Chalk","Moss","Mixed"),"12 oz stoneware, dishwasher safe."),
P("pot-enamel","Enamel pot","Kitchen",118,C("3 qt","5 qt"),C("Cream","Cobalt","Black"),"Cast iron with an enamel finish."),
P("knives-set","Kitchen knife set","Kitchen",190,C("3 piece","5 piece"),C("Walnut handle","Black handle"),"Carbon steel, wood block."),
P("apron-linen","Linen apron","Kitchen",34,C("Regular","Long"),C("Oat","Indigo","Rust"),"Adjustable neck strap, front pocket."),
P("salt-cellar","Salt cellar","Kitchen",24,S1,C("Oak","Walnut"),"Swivel lid for countertop use."),
P("carafe-glass","Glass carafe","Kitchen",40,C("1 L","1.5 L"),C("Clear","Smoke"),"Hand-blown glass with a cork stopper."),
P("mat-desk","Felt desk mat","Desk",49,C("28 in","36 in"),C("Charcoal","Oat","Moss"),"Wool felt with a leather edge."),
P("tray-pen","Pen tray","Desk",26,S1,C("Oak","Walnut","Black"),"Shallow tray with a pencil groove."),
P("riser-monitor","Monitor riser","Desk",72,C("Standard","Wide"),C("Oak","Walnut"),"Holds a monitor and a keyboard underneath."),
P("notebooks-set","Notebook set of three","Desk",22,C("A5","A6"),C("Natural","Slate"),"Lay-flat binding, dotted pages."),
P("box-cable","Cable box","Desk",39,S1,C("Oak","Black"),"Hides a power strip and the cables."),
P("pot-plant","Ceramic plant pot","Desk",30,C("4 in","6 in","8 in"),C("Chalk","Moss","Clay"),"Drainage hole and saucer included.")
];
window.LS_PRODUCTS.forEach(function(p,i){p.hue=[28,95,150,200,15,45][i%6]});
})();
