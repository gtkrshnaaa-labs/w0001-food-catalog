(function (App) {
  'use strict';

  const PLACEHOLDER_IMAGE = './assets/images/food/dish-placeholder.svg';

  const CATEGORIES = [
    { id: 'all', label: 'Everything' },
    { id: 'breakfast', label: 'Breakfast' },
    { id: 'pastry', label: 'Pastry' },
    { id: 'savory', label: 'Savory' },
    { id: 'desserts', label: 'Desserts' },
    { id: 'drinks', label: 'Drinks' },
  ];

  const FOOD_ITEMS = [
    {
      id: 'brioche-berry-pancakes',
      name: 'Brioche Berry Pancakes',
      category: 'breakfast',
      price: 14.5,
      prepTime: '12 min',
      calories: 520,
      badge: 'House Favorite',
      featured: true,
      image: './assets/images/food/brioche-berry-pancakes.png',
      description:
        'Three cloud-soft brioche pancakes layered with macerated strawberries, wild blueberries, whipped vanilla bean cream, and pure maple syrup.',
      ingredients: ['Brioche Batter', 'Strawberries', 'Blueberries', 'Vanilla Cream', 'Maple Syrup'],
      dietary: ['Vegetarian'],
      tasteProfile: { sweet: 4, savory: 1, richness: 4 },
    },
    {
      id: 'matcha-cream-croissant',
      name: 'Matcha Cream Croissant',
      category: 'pastry',
      price: 7.25,
      prepTime: '5 min',
      calories: 380,
      badge: 'Freshly Baked',
      featured: false,
      image: './assets/images/food/matcha-cream-croissant.png',
      description:
        'Twenty-seven layers of cultured French butter pastry filled with ceremonial Uji matcha diplomat cream and finished with a delicate matcha dusting.',
      ingredients: ['Cultured Butter', 'Uji Matcha', 'Custard Cream', 'Stoneground Flour'],
      dietary: ['Vegetarian'],
      tasteProfile: { sweet: 3, savory: 1, richness: 4 },
    },
    {
      id: 'chicken-katsu-sando',
      name: 'Crispy Chicken Katsu Sando',
      category: 'savory',
      price: 15.0,
      prepTime: '14 min',
      calories: 640,
      badge: 'Chef Pick',
      featured: false,
      image: './assets/images/food/chicken-katsu-sando.png',
      description:
        'Golden panko-crusted chicken thigh tucked between toasted Japanese milk bread with crisp shredded cabbage and house-brewed tonkatsu glaze.',
      ingredients: ['Milk Bread', 'Chicken Thigh', 'Panko', 'Shredded Cabbage', 'Tonkatsu Sauce'],
      dietary: ['High Protein'],
      tasteProfile: { sweet: 1, savory: 5, richness: 4 },
    },
    {
      id: 'truffle-mushroom-ramen',
      name: 'Truffle Mushroom Ramen',
      category: 'savory',
      price: 17.5,
      prepTime: '16 min',
      calories: 590,
      badge: 'Warm Bowl',
      featured: false,
      image: './assets/images/food/truffle-mushroom-ramen.png',
      description:
        'Silky roasted mushroom and kombu broth poured over springy wheat noodles, topped with seared shiitake, soft-boiled ajitama egg, and black truffle oil.',
      ingredients: ['Wheat Noodles', 'Shiitake & Maitake', 'Ajitama Egg', 'Black Truffle Oil', 'Nori'],
      dietary: ['Vegetarian'],
      tasteProfile: { sweet: 1, savory: 5, richness: 5 },
    },
    {
      id: 'strawberry-mochi-donut',
      name: 'Strawberry Mochi Donut',
      category: 'desserts',
      price: 5.5,
      prepTime: '4 min',
      calories: 290,
      badge: 'Sweet Treat',
      featured: false,
      image: './assets/images/food/strawberry-mochi-donut.png',
      description:
        'Chewy tapioca-flour ring glazed in bright strawberry icing and sprinkled with crisp freeze-dried berry crumble.',
      ingredients: ['Sweet Rice Flour', 'Strawberry Glaze', 'Freeze-Dried Berries', 'Vanilla'],
      dietary: ['Gluten-Free', 'Vegetarian'],
      tasteProfile: { sweet: 5, savory: 0, richness: 3 },
    },
    {
      id: 'iced-caramel-latte',
      name: 'Iced Caramel Oat Latte',
      category: 'drinks',
      price: 6.25,
      prepTime: '4 min',
      calories: 210,
      badge: 'Signature Sip',
      featured: false,
      image: './assets/images/food/iced-caramel-latte.png',
      description:
        'Double-shot single-origin espresso poured over crystal ice and creamy barista oat milk, swirled with burnt-sugar salted caramel.',
      ingredients: ['Single-Origin Espresso', 'Barista Oat Milk', 'Salted Caramel', 'Sea Salt'],
      dietary: ['Vegan', 'Dairy-Free'],
      tasteProfile: { sweet: 3, savory: 1, richness: 3 },
    },
    {
      id: 'avocado-egg-toast',
      name: 'Avocado Egg Brioche Toast',
      category: 'breakfast',
      price: 13.0,
      prepTime: '10 min',
      calories: 460,
      badge: 'Morning Classic',
      featured: false,
      image: './assets/images/food/avocado-egg-toast.png',
      description:
        'Thick-cut griddled brioche topped with smashed Hass avocado, a runny sunny-side-up egg, Aleppo chili flakes, and flaky sea salt.',
      ingredients: ['Griddled Brioche', 'Hass Avocado', 'Pasture-Raised Egg', 'Aleppo Pepper', 'Lemon'],
      dietary: ['Vegetarian'],
      tasteProfile: { sweet: 1, savory: 4, richness: 3 },
    },
    {
      id: 'yuzu-sparkling-lemonade',
      name: 'Yuzu Sparkling Lemonade',
      category: 'drinks',
      price: 5.75,
      prepTime: '3 min',
      calories: 110,
      badge: 'Refreshing',
      featured: false,
      image: './assets/images/food/yuzu-sparkling-lemonade.png',
      description:
        'Bright Japanese yuzu citrus juice shaken with raw wildflower honey, topped with crisp sparkling water and fresh garden mint.',
      ingredients: ['Yuzu Juice', 'Sparkling Water', 'Wildflower Honey', 'Fresh Mint'],
      dietary: ['Vegan', 'Gluten-Free'],
      tasteProfile: { sweet: 3, savory: 0, richness: 1 },
    },
  ];

  App.PLACEHOLDER_IMAGE = PLACEHOLDER_IMAGE;
  App.CATEGORIES = CATEGORIES;
  App.FOOD_ITEMS = FOOD_ITEMS;
})(window.CrumbApp = window.CrumbApp || {});
