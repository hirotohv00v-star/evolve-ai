
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>PROJECT EVOLVE</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main class="app">
    <header>
      <h1>EVOLVE</h1>
      <p>Independent AI Project</p>
    </header>

    <section id="chat">
      <div class="message ai">
        EVOLVEの開発テストを開始します。
      </div>
    </section>

    <form id="chatForm">
      <input id="userInput" placeholder="メッセージを入力..." autocomplete="off">
      <button type="submit">送信</button>
    </form>

    <p id="status">System Ready</p>
  </main>
  <script type="module" src="script.js"></script>
</body>
</html>
