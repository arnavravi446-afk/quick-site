/* Demo catalog. The real store has about 2,000 products (from their stock export); this list stands in for it,
   and the order page pages through it the same way it would page through 2,000. */
(function () {
  const pix = window.qPix || (u => u);
  const IMG = n => n.startsWith('/') ? n : pix('https://www.themealdb.com/images/ingredients/' + encodeURIComponent(n) + '-Small.png', 128);
  const BG = { 'Fruit & veg': '#E3F4E6', 'Fish': '#DDEFFB', 'Meat & chicken': '#FFE4E6', 'Dairy & eggs': '#FFF4CC', 'Bakery': '#F4ECE0', 'Rice & oils': '#F1EAFB', 'Spices': '#FFE8D6', 'Snacks & drinks': '#FDE7F0' };
  // [name, category, price, image, size]
  const L = [
    ['Tomatoes', 'Fruit & veg', 5.25, 'Tomatoes', '1 kg'], ['Potatoes', 'Fruit & veg', 8.75, 'Potatoes', '2 kg'], ['Red onion', 'Fruit & veg', 4.5, 'Red Onions', '1 kg'],
    ['Carrots', 'Fruit & veg', 4.95, 'Carrots', '1 kg'], ['Cucumber', 'Fruit & veg', 5.5, 'Cucumber', '1 kg'], ['Lemons', 'Fruit & veg', 4.25, 'Lemon', '500 g'],
    ['Limes', 'Fruit & veg', 3.5, 'Lime', '250 g'], ['Bananas', 'Fruit & veg', 6.25, 'Banana', '1 kg'], ['Avocado', 'Fruit & veg', 12.5, 'Avocado', '2 pcs'],
    ['Spinach', 'Fruit & veg', 3.75, 'Spinach', 'bunch'], ['Garlic', 'Fruit & veg', 4.75, 'Garlic', '250 g'], ['Ginger', 'Fruit & veg', 3.95, 'Ginger', '250 g'],
    ['Broccoli', 'Fruit & veg', 7.5, 'Broccoli', '500 g'], ['Mushrooms', 'Fruit & veg', 6.75, 'Mushrooms', '250 g'], ['Red pepper', 'Fruit & veg', 9.25, 'Red Pepper', '500 g'],
    ['Green chilli', 'Fruit & veg', 2.75, 'Green Chilli', '100 g'], ['Cabbage', 'Fruit & veg', 4.25, 'Cabbage', '1 pc'], ['Cauliflower', 'Fruit & veg', 6.5, 'Cauliflower', '1 pc'],
    ['Strawberries', 'Fruit & veg', 14.5, 'Strawberries', '250 g'], ['Oranges', 'Fruit & veg', 7.25, 'Orange', '1 kg'], ['Mango', 'Fruit & veg', 11.75, 'Mango', '1 kg'],
    ['Aubergine', 'Fruit & veg', 5.75, 'Aubergine', '1 kg'], ['Coriander', 'Fruit & veg', 1.5, 'Coriander', 'bunch'], ['Mint', 'Fruit & veg', 1.5, 'Mint', 'bunch'],
    ['Kalanji fish', 'Fish', 24, '/img/kalanji.jpg', '1 kg'], ['Manthal fish', 'Fish', 18, '/img/manthal.jpg', '1 kg'], ['Mullan fish', 'Fish', 16, '/img/mullan.jpg', '1 kg'],
    ['Rohu fish', 'Fish', 21, '/img/ruhu.jpg', '1 kg'], ['Tilapia', 'Fish', 14, '/img/tilapia.jpg', '1 kg'], ['Tuna', 'Fish', 29, '/img/tuna.jpg', '1 kg'],
    ['Norwegian salmon', 'Fish', 49, 'Salmon', '500 g'], ['Tiger prawns', 'Fish', 39, 'Prawns', '500 g'], ['Hammour fillet', 'Fish', 58, 'White Fish', '1 kg'],
    ['Whole chicken', 'Meat & chicken', 19.5, 'Chicken', '1 kg'], ['Chicken breast', 'Meat & chicken', 24.75, 'Chicken Breast', '1 kg'], ['Chicken thighs', 'Meat & chicken', 21, 'Chicken Thighs', '1 kg'],
    ['Lamb chops', 'Meat & chicken', 42, 'Lamb', '500 g'], ['Beef mince', 'Meat & chicken', 27.5, 'Beef', '500 g'], ['Mutton curry cut', 'Meat & chicken', 46, 'Lamb Mince', '1 kg'],
    ['Fresh milk', 'Dairy & eggs', 6.5, 'Milk', '1 L'], ['Greek yogurt', 'Dairy & eggs', 11.25, 'Greek Yogurt', '500 g'], ['Salted butter', 'Dairy & eggs', 13.5, 'Butter', '200 g'],
    ['Eggs, free range', 'Dairy & eggs', 24, 'Eggs', '30 pcs'], ['Cheddar block', 'Dairy & eggs', 21.75, 'Cheddar Cheese', '400 g'], ['Labneh', 'Dairy & eggs', 9.5, 'Cream Cheese', '400 g'],
    ['Mozzarella', 'Dairy & eggs', 16.25, 'Mozzarella', '200 g'], ['Feta', 'Dairy & eggs', 13.75, 'Feta', '200 g'], ['Cooking cream', 'Dairy & eggs', 7.5, 'Double Cream', '250 ml'],
    ['Brown bread', 'Bakery', 5.5, 'Bread', '600 g'], ['Arabic bread', 'Bakery', 2.5, 'Flour Tortilla', '6 pcs'], ['Croissants', 'Bakery', 9.75, 'Puff Pastry', '4 pcs'],
    ['Basmati rice', 'Rice & oils', 42.5, 'Basmati Rice', '5 kg'], ['Long grain rice', 'Rice & oils', 24.5, 'Rice', '5 kg'], ['Plain flour', 'Rice & oils', 9.25, 'Plain Flour', '2 kg'],
    ['White sugar', 'Rice & oils', 8.5, 'Sugar', '2 kg'], ['Olive oil', 'Rice & oils', 32, 'Olive Oil', '1 L'], ['Sunflower oil', 'Rice & oils', 18.75, 'Sunflower Oil', '1.8 L'],
    ['Red lentils', 'Rice & oils', 8.25, 'Red Lentils', '1 kg'], ['Chickpeas', 'Rice & oils', 7.75, 'Chickpeas', '1 kg'], ['Spaghetti', 'Rice & oils', 4.5, 'Spaghetti', '500 g'],
    ['Rolled oats', 'Rice & oils', 11.5, 'Oats', '1 kg'], ['Chopped tomatoes', 'Rice & oils', 3.25, 'Chopped Tomatoes', '400 g'], ['Coconut milk', 'Rice & oils', 5.75, 'Coconut Milk', '400 ml'],
    ['Cumin seeds', 'Spices', 6.5, 'Cumin', '200 g'], ['Turmeric powder', 'Spices', 5.25, 'Turmeric', '200 g'], ['Paprika', 'Spices', 6.75, 'Paprika', '100 g'],
    ['Cinnamon sticks', 'Spices', 7.25, 'Cinnamon Stick', '100 g'], ['Cardamom', 'Spices', 18.5, 'Cardamom', '100 g'], ['Black pepper', 'Spices', 8.75, 'Black Pepper', '200 g'],
    ['Saffron', 'Spices', 29, 'Saffron', '1 g'], ['Sea salt', 'Spices', 3.5, 'Salt', '1 kg'], ['Soy sauce', 'Spices', 6.25, 'Soy Sauce', '250 ml'],
    ['Ground coffee', 'Snacks & drinks', 28, 'Coffee', '250 g'], ['Mineral water', 'Snacks & drinks', 9.5, 'Water', '12 × 500 ml'], ['Dark chocolate', 'Snacks & drinks', 8.75, 'Dark Chocolate', '100 g'],
    ['Mixed nuts', 'Snacks & drinks', 22, 'Almonds', '400 g'], ['Dates', 'Snacks & drinks', 29.5, 'Dates', '1 kg'], ['Cashew nuts', 'Snacks & drinks', 26, 'Cashew Nuts', '400 g'],
    ['Peanut butter', 'Snacks & drinks', 14.5, 'Peanut Butter', '340 g'], ['Honey', 'Snacks & drinks', 26.5, 'Honey', '500 g'], ['Raisins', 'Snacks & drinks', 9.75, 'Raisins', '400 g']
  ];
  const P = L.map((p, i) => ({ id: i, name: p[0], cat: p[1], price: p[2], img: IMG(p[3]), size: p[4], bg: BG[p[1]] }));
  window.WACAT = { products: P, cats: Object.keys(BG), byId: id => P[id] };
})();
