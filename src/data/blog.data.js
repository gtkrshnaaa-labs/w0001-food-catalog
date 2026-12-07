(function (App) {
  'use strict';

  const BLOG_POSTS = [
    {
      slug: 'why-we-bake-before-sunrise',
      title: 'Why we bake before sunrise',
      category: 'Kitchen notes',
      date: '2026-11-18',
      readTime: '6 min read',
      image: './assets/images/food/matcha-cream-croissant.png',
      imageAlt: 'Matcha cream croissant on a warm plate',
      excerpt:
        'The first tray lands at seven. Here is what happens in the quiet hours before the doors open, and why the schedule is not negotiable.',
      sections: [
        {
          heading: 'The kitchen at 4:40',
          paragraphs: [
            'The lights come on before the street does. The first thing we do is check the dough, not the clock. If the overnight proof has moved too fast, the whole morning shifts with it.',
            'There is no dramatic reveal. Baking is a sequence of small decisions made early: butter temperature, bench warmth, the feel of a laminated block under the palm. By the time the first croissant goes in, most of the work is already done.',
          ],
        },
        {
          heading: 'The seven o clock tray',
          paragraphs: [
            'The first tray lands at seven because that is when the crust is at its best, not because seven looks good on a sign. By eight, the room smells like browned butter. By nine, the first batch is usually gone.',
            'We bake in small batches because the alternative is a tray that sits under a lamp. A croissant has a short window where the shell shatters and the centre is still custardy. We would rather run out than serve the far side of that window.',
          ],
        },
        {
          heading: 'What the early shift protects',
          paragraphs: [
            'The early shift protects the quiet. It gives us time to taste the cream, adjust the salt, and notice when a batch is not right. That kind of attention does not survive a rushed kitchen.',
            'It also protects the rest of the day. When the bake is finished, the kitchen can turn its attention to the savoury side: stock, cabbage, cutlets, the slow build of the ramen broth. One shift does not collapse into the next.',
          ],
        },
      ],
      pullQuote: 'We would rather run out than serve the far side of the window.',
      relatedProductIds: ['matcha-cream-croissant', 'brioche-berry-pancakes'],
    },
    {
      slug: 'a-note-on-matcha',
      title: 'A note on matcha',
      category: 'Ingredients',
      date: '2026-10-29',
      readTime: '5 min read',
      image: './assets/images/food/matcha-cream-croissant.png',
      imageAlt: 'Matcha cream croissant with a delicate green dusting',
      excerpt:
        'Why ceremonial matcha belongs in a croissant, how we keep it green, and the difference between brightness and bitterness.',
      sections: [
        {
          heading: 'Bright, not bitter',
          paragraphs: [
            'Matcha is not a flavour to hide behind sugar. The good stuff has a marine edge, a soft sweetness, and a finish that stays green. The wrong stuff tastes like a lawn clipping that has been left in the sun.',
            'We use ceremonial grade Uji matcha for the cream and a lighter dusting at the pass. The cream carries the fat and the dusting carries the aroma. If we reversed the ratio, the pastry would turn bitter before the second bite.',
          ],
        },
        {
          heading: 'The temperature problem',
          paragraphs: [
            'Matcha does not like heat. Cream that is too warm turns dull and the colour shifts from jade to olive. We fold the matcha into the diplomat cream once it has cooled to the right point, then fill the croissant at the pass.',
            'This is also why we do not fill the pastries in the morning and stack them in the case. The shell would soften, the cream would oxidise, and the first bite would be a compromise.',
          ],
        },
        {
          heading: 'How to drink it with a pastry',
          paragraphs: [
            'A cut of acidity helps. The yuzu lemonade is the obvious pairing, but an iced latte with a little less caramel also works. What you want is a clean line between the fat of the butter and the green of the tea.',
            'If you are having the croissant at home, take it out of the fridge twenty minutes before you eat it. The butter needs to relax. The matcha does not.',
          ],
        },
      ],
      pullQuote: 'The cream carries the fat. The dusting carries the aroma. Do not reverse the ratio.',
      relatedProductIds: ['matcha-cream-croissant', 'yuzu-sparkling-lemonade'],
    },
    {
      slug: 'the-case-for-a-short-menu',
      title: 'The case for a short menu',
      category: 'Kitchen philosophy',
      date: '2026-10-08',
      readTime: '7 min read',
      image: './assets/images/food/truffle-mushroom-ramen.png',
      imageAlt: 'A bowl of truffle mushroom ramen on a wooden coaster',
      excerpt:
        'Eight dishes is not a limitation. It is the only way we can make every plate the way we want to eat it.',
      sections: [
        {
          heading: 'The cost of everything',
          paragraphs: [
            'A longer menu looks generous. In practice, it spreads attention thin: more prep, more storage, more chances for a component to sit a day too long. The guest sees variety. The kitchen sees a hundred small compromises.',
            'We keep eight dishes. It is enough to cover a morning, a lunch, and a sweet finish without asking the kitchen to be three restaurants at once.',
          ],
        },
        {
          heading: 'Depth over range',
          paragraphs: [
            'A short menu lets us go deeper. The ramen broth gets two days. The pancake batter rests overnight. The caramel is cooked one shade past comfortable because we have the time to watch it.',
            'It also makes the menu easier to change. When strawberries are good, the pancakes change. When they are not, we do not pretend. The menu is a living document, not a laminated promise.',
          ],
        },
        {
          heading: 'What we say no to',
          paragraphs: [
            'We say no to the dish that needs a component we cannot make well. We say no to the trend that would double the prep list. We say no to the extra plate that would make the pass slower without making the table happier.',
            'That is not minimalism for its own sake. It is a way to keep the standard high when the room is full and the tickets are stacking up.',
          ],
        },
      ],
      pullQuote: 'The menu is a living document, not a laminated promise.',
      relatedProductIds: ['truffle-mushroom-ramen', 'chicken-katsu-sando'],
    },
    {
      slug: 'rendering-the-menu-in-3d',
      title: 'Rendering the menu in 3D',
      category: 'Studio',
      date: '2026-09-24',
      readTime: '8 min read',
      image: './assets/images/food/strawberry-mochi-donut.png',
      imageAlt: 'Strawberry mochi donut with pink glaze and sprinkles',
      excerpt:
        'Every dish on this site is a program-authored Three.js render. Here is why we built the pipeline, and why the browser never downloads it.',
      sections: [
        {
          heading: 'No photos, no stock',
          paragraphs: [
            'The menu images are not photographs and they are not generated by an image model. Each dish is built in code from primitives, curves, and procedural materials, lit in a headless browser, and captured as a transparent PNG.',
            'The pipeline gives us a consistent light, a consistent plate, and a palette that belongs to the site. It also means we can change the menu without booking a studio.',
          ],
        },
        {
          heading: 'What the browser receives',
          paragraphs: [
            'The browser never downloads Three.js. Rendering happens in a development tool, then the finished PNGs are quantized and served as static assets. The runtime is still plain HTML, CSS, and classic JavaScript.',
            'The images are 720px with the visible content centered in a 600px box. That keeps the food exactly in the middle of every tile and the whole media set around two hundred kilobytes.',
          ],
        },
        {
          heading: 'Why the food stays centered',
          paragraphs: [
            'A rendered PNG has transparent margins. If those margins are uneven, the dish looks off-centre even when the layout is correct. Our tool crops to the alpha bounds, scales the content, and pastes it into the square canvas with equal margins.',
            'Then the browser test checks the actual alpha center, not just the image box. If a render drifts by more than three pixels, the suite fails. That is the kind of detail you cannot eyeball across eight plates.',
          ],
        },
      ],
      pullQuote: 'The browser never downloads Three.js. It only downloads the finished plates.',
      relatedProductIds: ['strawberry-mochi-donut', 'brioche-berry-pancakes'],
    },
  ];

  function getPost(slug) {
    return BLOG_POSTS.find((post) => post.slug === slug) || null;
  }

  App.BLOG_POSTS = BLOG_POSTS;
  App.getBlogPost = getPost;
})(window.CrumbApp = window.CrumbApp || {});
