(function (App) {
  'use strict';

  const PRODUCT_DETAILS = {
    'brioche-berry-pancakes': {
      longDescription:
        'A short stack built on overnight brioche batter, cooked to order so the edges stay crisp and the centre stays cloud-soft. The plate finishes with macerated strawberries, wild blueberries, vanilla bean cream, and maple syrup reduced with a pinch of sea salt.',
      composition: [
        { name: 'Buttermilk brioche batter', amount: '180 g', note: 'Rested overnight' },
        { name: 'Macerated strawberries', amount: '60 g', note: 'Market fruit, lemon, sugar' },
        { name: 'Wild blueberries', amount: '30 g', note: 'Folded through the stack' },
        { name: 'Vanilla bean whipped cream', amount: '45 g', note: 'Churned in-house' },
        { name: 'Maple syrup', amount: '20 ml', note: 'Reduced with sea salt' },
        { name: 'Cultured butter', amount: '10 g', note: 'Brushed between layers' },
      ],
      allergens: ['Gluten', 'Dairy', 'Egg'],
      nutrition: { calories: 520, protein: '11 g', carbs: '68 g', fat: '22 g', sugar: '31 g', fibre: '3 g' },
      chefNote:
        'Do not press the stack. The air between the pancakes is part of the dish. We rest the batter overnight so the crumb stays tender instead of heavy.',
      pairing: 'Iced Caramel Oat Latte',
      sourcing: 'Strawberries from the morning market; maple from a small family sugarhouse.',
      serving: 'Best within ten minutes. Cream and syrup arrive on the side so you can pace the plate.',
    },
    'matcha-cream-croissant': {
      longDescription:
        'A twenty-seven layer croissant built with cultured French butter, baked until the shell shatters, then filled at the pass with ceremonial Uji matcha diplomat cream. A fine matcha dusting keeps the finish grassy rather than sweet.',
      composition: [
        { name: 'Cultured butter croissant', amount: '95 g', note: '27 laminated layers' },
        { name: 'Uji matcha diplomat cream', amount: '55 g', note: 'Ceremonial grade' },
        { name: 'Matcha dusting', amount: '1 g', note: 'Stone-milled in Kyoto' },
        { name: 'Cane sugar', amount: '4 g', note: 'In the cream only' },
      ],
      allergens: ['Gluten', 'Dairy', 'Egg'],
      nutrition: { calories: 380, protein: '7 g', carbs: '34 g', fat: '24 g', sugar: '12 g', fibre: '2 g' },
      chefNote:
        'We fill after the bake, never before. The layers stay crisp and the matcha keeps its bright, vegetal edge.',
      pairing: 'Yuzu Sparkling Lemonade',
      sourcing: 'Ceremonial grade Uji matcha; cultured butter from a small French dairy.',
      serving: 'Served at room temperature. Warm for three minutes if you prefer a softer centre.',
    },
    'chicken-katsu-sando': {
      longDescription:
        'Golden panko-crusted chicken thigh tucked between toasted Japanese milk bread, crisp shredded cabbage, and a house-brewed tonkatsu glaze. The cutlet rests on a rack after frying so the crust stays shatteringly crisp.',
      composition: [
        { name: 'Japanese milk bread', amount: '2 slices', note: 'Baked in-house' },
        { name: 'Panko chicken thigh', amount: '120 g', note: 'Pasture-raised' },
        { name: 'Shredded cabbage', amount: '40 g', note: 'Chilled, lightly dressed' },
        { name: 'Tonkatsu glaze', amount: '25 g', note: 'Brewed with dates and tamari' },
        { name: 'Cultured butter', amount: '8 g', note: 'For the toast' },
      ],
      allergens: ['Gluten', 'Dairy', 'Egg', 'Soy'],
      nutrition: { calories: 640, protein: '32 g', carbs: '58 g', fat: '29 g', sugar: '9 g', fibre: '4 g' },
      chefNote:
        'The cutlet rests on a rack, never on paper. Steam is the enemy of the crust, and the sando is assembled only when the order lands.',
      pairing: 'Yuzu Sparkling Lemonade',
      sourcing: 'Pasture-raised chicken thigh; panko toasted in-house every morning.',
      serving: 'Cut in half at the counter so the layers stay visible. Eat with your hands.',
    },
    'truffle-mushroom-ramen': {
      longDescription:
        'A two-day mushroom and kombu broth poured over springy wheat noodles, topped with seared shiitake and maitake, a soft-boiled ajitama egg, nori, and black truffle oil added at the pass.',
      composition: [
        { name: 'Wheat noodles', amount: '140 g', note: 'Springy, alkaline' },
        { name: 'Mushroom-kombu broth', amount: '400 ml', note: 'Two-day build' },
        { name: 'Seared shiitake and maitake', amount: '70 g', note: 'Cooked to order' },
        { name: 'Ajitama egg', amount: '1', note: 'Six-minute cure' },
        { name: 'Black truffle oil', amount: '5 ml', note: 'Added at the pass' },
        { name: 'Nori and scallion', amount: '12 g', note: 'Finished at the counter' },
      ],
      allergens: ['Gluten', 'Egg', 'Soy'],
      nutrition: { calories: 590, protein: '21 g', carbs: '62 g', fat: '24 g', sugar: '6 g', fibre: '5 g' },
      chefNote:
        'The broth is built over two days. The truffle oil goes in at the pass, never in the pot, so the aroma stays alive on the way to the table.',
      pairing: 'Matcha Cream Croissant',
      sourcing: 'Shiitake from a small regenerative farm; kombu from Hokkaido.',
      serving: 'Eat the noodles first. The bowl is hottest when it reaches the table.',
    },
    'strawberry-mochi-donut': {
      longDescription:
        'A chewy sweet rice flour ring glazed in bright strawberry icing and finished with crisp freeze-dried berry crumble. The glaze goes on while the ring is still warm, which is how it stays glossy and thin.',
      composition: [
        { name: 'Sweet rice flour dough', amount: '90 g', note: 'Tapioca and rice flour' },
        { name: 'Strawberry glaze', amount: '30 g', note: 'Real fruit, no gelatine' },
        { name: 'Freeze-dried berries', amount: '5 g', note: 'Crushed at service' },
        { name: 'Vanilla', amount: '1 g', note: 'In the dough' },
      ],
      allergens: ['Dairy', 'Egg'],
      nutrition: { calories: 290, protein: '4 g', carbs: '41 g', fat: '12 g', sugar: '18 g', fibre: '1 g' },
      chefNote:
        'The glaze goes on while the ring is still warm. That is the only way it stays glossy and thin instead of turning into a candy shell.',
      pairing: 'Iced Caramel Oat Latte',
      sourcing: 'Sweet rice flour from California; freeze-dried strawberries from a small berry farm.',
      serving: 'Best the day it is made. We do not refrigerate it.',
    },
    'iced-caramel-latte': {
      longDescription:
        'A double shot of single-origin espresso poured over crystal ice and creamy barista oat milk, swirled with a burnt-sugar salted caramel that sits just this side of bitter.',
      composition: [
        { name: 'Single-origin espresso', amount: '60 ml', note: 'Double shot' },
        { name: 'Barista oat milk', amount: '180 ml', note: 'Unsweetened' },
        { name: 'Salted burnt caramel', amount: '20 ml', note: 'House-made' },
        { name: 'Crystal ice', amount: '120 g', note: 'Filtered water' },
      ],
      allergens: [],
      nutrition: { calories: 210, protein: '3 g', carbs: '28 g', fat: '7 g', sugar: '19 g', fibre: '2 g' },
      chefNote:
        'We cook the caramel one shade past comfortable. That is where the salted edge comes from. Stir before the first sip; the caramel settles.',
      pairing: 'Brioche Berry Pancakes',
      sourcing: 'Single-origin espresso; barista oat milk; sea salt from the coast.',
      serving: 'Served over crystal ice. Ask for it less sweet and we will pull back the caramel.',
    },
    'avocado-egg-toast': {
      longDescription:
        'Thick-cut griddled brioche topped with smashed Hass avocado, a runny sunny-side-up egg, Aleppo chili flakes, and flaky sea salt. Lemon is squeezed at the pass so the avocado stays bright.',
      composition: [
        { name: 'Griddled brioche', amount: '1 thick slice', note: 'Cultured butter' },
        { name: 'Hass avocado', amount: '80 g', note: 'Smashed with lemon' },
        { name: 'Pasture-raised egg', amount: '1', note: 'Sunny side up' },
        { name: 'Aleppo pepper', amount: '0.5 g', note: 'Mild, fruity heat' },
        { name: 'Lemon and sea salt', amount: 'to finish', note: 'At the pass' },
      ],
      allergens: ['Gluten', 'Dairy', 'Egg'],
      nutrition: { calories: 460, protein: '17 g', carbs: '38 g', fat: '27 g', sugar: '5 g', fibre: '7 g' },
      chefNote:
        'We smash the avocado with lemon at the last minute. It should taste green and clean, not heavy. The yolk is runny by design.',
      pairing: 'Yuzu Sparkling Lemonade',
      sourcing: 'Hass avocados ripened in-house; eggs from a pasture-raised flock.',
      serving: 'Ask for the egg set if you prefer it firm. We will not judge you.',
    },
    'yuzu-sparkling-lemonade': {
      longDescription:
        'Bright Japanese yuzu juice shaken with raw wildflower honey, topped with crisp sparkling water and fresh garden mint. A clean, floral pour that cuts through a rich plate.',
      composition: [
        { name: 'Yuzu juice', amount: '30 ml', note: 'Cold-pressed' },
        { name: 'Sparkling water', amount: '180 ml', note: 'Fine bubbles' },
        { name: 'Wildflower honey', amount: '15 ml', note: 'Raw' },
        { name: 'Fresh mint', amount: '3 g', note: 'Garden mint' },
        { name: 'Ice', amount: '100 g', note: 'Filtered water' },
      ],
      allergens: [],
      nutrition: { calories: 110, protein: '0 g', carbs: '27 g', fat: '0 g', sugar: '24 g', fibre: '0 g' },
      chefNote:
        'We shake the yuzu with honey first, so the citrus oils wake up before the bubbles go in. The mint is slapped, not muddled, to keep it clean.',
      pairing: 'Crispy Chicken Katsu Sando',
      sourcing: 'Cold-pressed yuzu juice; wildflower honey from a small apiary.',
      serving: 'Stir before drinking. The honey settles at the bottom.',
    },
  };

  App.PRODUCT_DETAILS = PRODUCT_DETAILS;
})(window.CrumbApp = window.CrumbApp || {});
