const SAMPLE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Tanoshii Cafe</title>
</head>
<body>
  <header class="nav">
    <a class="logo" href="/">Tanoshii</a>
    <nav>
      <ul>
        <li><a href="/menu">Menu</a></li>
        <li><a href="/about">About</a></li>
        <li><a href="/contact">Contact</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <section class="hero">
      <h1>Warm drinks, warmer welcomes.</h1>
      <p class="tagline">A cozy corner for your afternoon reset.</p>
      <button class="cta">See the menu</button>
    </section>
    <section class="featured">
      <h2>This week's picks</h2>
      <article class="card">
        <img src="matcha.jpg" alt="Iced matcha">
        <h3>Iced Matcha Latte</h3>
        <p>Grassy, sweet, stone-ground.</p>
      </article>
      <article class="card">
        <img src="hojicha.jpg" alt="Hojicha">
        <h3>Hojicha Cloud</h3>
        <p>Roasted and mellow, topped with foam.</p>
      </article>
      <article class="card">
        <img src="yuzu.jpg" alt="Yuzu">
        <h3>Yuzu Spritz</h3>
        <p>Citrus fizz with a sea-salt rim.</p>
      </article>
    </section>
  </main>
  <footer>
    <small>© 2026 Tanoshii Co.</small>
  </footer>
</body>
</html>`;

export default SAMPLE_HTML;
