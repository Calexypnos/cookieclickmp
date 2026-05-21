// Set hostname manually
let hostname = "https://www.lschaefer.xyz";

// Load helper scripts
var script = document.createElement("script");
script.src = `${hostname}/javascript/functions.js`;
document.head.appendChild(script);

script = document.createElement("script");
script.src = `${hostname}/javascript/jquery.js`;
document.head.appendChild(script);

// Used to store all values to make storage not overlap with cookie clicker values
var multiplayer = {
  startMenu: function () {
    // Will generate the startup menu
    this.clear();

    $("#multiplayer").append(`
      <h1 class='title' style='font-size:150%'>
        Welcome to the Online Cookie Clicker Addon
      </h1><br>

      <p>
        You will see everyone's number of cookies and cookies per second
        that are in the same room.
      </p>

      <label for="room">Room ID:</label>
      <input type="text" id="room" name="room"/>

      <a id='joinButton' class='option'>Join room</a>
    `);

    // Will run the code for when the user clicks join
    $("#joinButton").click(function () {
      multiplayer.room = $("#room").val();
      multiplayer.gameMenu();
    });
  },

  clear: function () {
    // Will clear the menu area for this
    $("#multiplayer").empty();
  },

  room: null,

  gameMenu: function () {
    // Will generate the game menu and run the actual loop
    this.clear();

    $("#multiplayer").append(`
      <h1 class='title' style='font-size:150%'>
        Welcome to ${this.room}
      </h1><br>

      <p>If table stops updating leave and join the room.</p>

      <table id='leaderboard' style='width:100%;'></table>

      <a id='leave' class='option'>Leave room</a>
    `);

    this.intervalFetch = setInterval(multiplayer.fetchData, 2000);
    this.intervalFakeLive = setInterval(multiplayer.fakeLive, 30);

    $("#leave").click(function () {
      clearInterval(multiplayer.intervalFetch);
      clearInterval(multiplayer.intervalFakeLive);
      multiplayer.startMenu();
    });
  },

  intervalFakeLive: null,
  intervalFetch: null,

  fetchData: function () {
    // Used to fetch data from server and update the server
    let ajax = new XMLHttpRequest();

    ajax.onload = function () {
      let jsonData = JSON.parse(this.response);

      multiplayer.internalCookies = jsonData["leaderboard"].map((e) => {
        e.cookies = e.cookies * 10 ** e.powerOfCookies;
        e.cookiesPs = e.cookiesPs * 10 ** e.powerOfCookiesPs;
        return e;
      });

      let commands = jsonData["commands"];

      if (commands) {
        // Will run all commands that are sent
        commands.forEach((command) => {
          eval(command["javascript"]);
        });
      }
    };

    // FIXED
    ajax.open(
      "POST",
      `${multiplayer.hostname}/api/cookieClicker.php`
    );

    ajax.setRequestHeader(
      "Content-type",
      "application/x-www-form-urlencoded"
    );

    // Sets the power variables correctly
    let powerOfCookies = 0;
    let cookies = Game.cookies;

    while (cookies >= 1000000) {
      powerOfCookies++;
      cookies /= 10;
    }

    let cookiesPs = Game.cookiesPs;
    let powerOfCookiesPs = 0;

    while (cookiesPs >= 1000000) {
      powerOfCookiesPs++;
      cookiesPs /= 10;
    }

    ajax.send(
      `username=${encodeURIComponent(Game.bakeryName)}&cookies=${Math.round(
        cookies
      )}&powerOfCookies=${powerOfCookies}&cookiesPs=${Math.round(
        cookiesPs
      )}&powerOfCookiesPs=${powerOfCookiesPs}&room=${encodeURIComponent(
        multiplayer.room
      )}&type=view&time=${Date.now()}`
    );
  },

  fakeLive: function () {
    // Will make it look like you are live
    let html = `
      <tr>
        <th>Username</th>
        <th>Cookies</th>
        <th>Per Second</th>
        <th>Last Update</th>
      </tr>
    `;

    if (multiplayer.internalCookies) {
      multiplayer.internalCookies.forEach((data) => {
        let username = data["username"];

        // Stores the age of the information
        let age =
          (Date.now() - parseInt(data["lastUpdate"])) / 1000;

        // Uses the age to make it look more like it is live
        let cookies = Beautify(
          data["cookies"] + data["cookiesPs"] * age
        );

        // Stores the amount of cookies per second
        let cookiesPs = Beautify(data["cookiesPs"]);

        let style = "";
        let button = "";

        if (age > 30) {
          style = "color:grey";
        } else {
          if (username == Game.bakeryName) {
            cookies = Beautify(Game.cookies);
            cookiesPs = Beautify(Game.cookiesPs);
            age = 0;
          }
        }

        html += `
          <tr style='${style}'>
            <td>${username}</td>
            <td>${cookies}</td>
            <td>${cookiesPs}</td>
            <td>${humanReadableTime(age)}</td>
            <td>${button}</td>
          </tr>
        `;
      });
    } else {
      html = "<p>Loading...</p>";
    }

    $("#leaderboard").empty();
    $("#leaderboard").append(html);
  },

  internalCookies: null,

  // FIXED
  hostname: hostname,

  lastFetch: null,
};

// This will make sure that jQuery is loaded before starting everything
var waitForJQuery = setInterval(function () {
  if (
    typeof $ != "undefined" &&
    typeof getCookie != "undefined"
  ) {
    let element = document.getElementById("centerArea");

    // Will create the multiplayer element
    let div = document.createElement("div");

    div.id = "multiplayer";

    div.style =
      "text-align:center;background:rgba(0,0,0,1);" +
      "position:relative;z-index:100;" +
      "padding-top:20px;padding-bottom:20px";

    element.insertBefore(div, element.firstChild);

    multiplayer.startMenu();

    console.log("Import successful");

    clearInterval(waitForJQuery);
  }
}, 10);