(() => {
  "use strict";

  const STORE = "20piezas.project-data.v1";
  const CLIENT_KEY = "20piezas.visitor-id.v1";
  const TYPES = {
    world: { label: "MUNDO", symbol: "✳", art: "art-world" },
    story: { label: "HISTORIA", symbol: "◈", art: "art-story" },
    object: { label: "OBJETO", symbol: "⌁", art: "art-object" }
  };

  const samples = [
    {
      id: "sample-city",
      title: "Inventemos una ciudad imposible",
      description: "Una ciudad que solo aparece cuando llueve. Decide cómo funciona, quién vive allí y qué secretos esconde.",
      type: "world", visibility: "public", owner: "sample",
      pieces: [
        ["Nora", "Las calles cambian de sitio cada medianoche."],
        ["Leo", "Los edificios crecen alrededor de los árboles, no al revés."],
        ["Mika", "La moneda oficial son los recuerdos felices."],
        ["Sol", "Hay una biblioteca donde los libros sueñan con sus lectores."],
        ["Alex", "Nadie tiene sombra cuando deja de llover."],
        ["Kai", "El transporte público son pequeños barcos por canales del cielo."],
        ["Vera", "La plaza central solo existe durante siete minutos."],
        ["Dani", "Los gatos son quienes cuidan los mapas."],
        ["Uma", "La luz de las farolas cambia según el ánimo de la ciudad."],
        ["Izan", "Las puertas se abren con una pregunta."],
        ["Noa", "Cada barrio tiene su propia estación del año."],
        ["Rai", "El reloj más antiguo mide las veces que alguien se ha reído."]
      ],
      createdAt: Date.now() - 172800000
    },
    {
      id: "sample-story",
      title: "Una historia escrita por desconocidos",
      description: "Cada participante añade una frase sin conocer el final. ¿Puede una historia encontrar su propio camino?",
      type: "story", visibility: "public", owner: "sample",
      pieces: [
        ["Luz", "El ascensor llevaba años detenido en una planta que no existía."],
        ["Teo", "Aquella mañana, alguien pulsó el botón por primera vez."],
        ["Ari", "Desde el otro lado llegó olor a pan recién hecho."],
        ["Mara", "Y una voz preguntó si habíamos traído la llave."]
      ],
      createdAt: Date.now() - 86400000
    },
    {
      id: "sample-object",
      title: "Diseñemos un objeto del futuro",
      description: "Un objeto que todavía no existe y que haría la vida más interesante. Cada pieza define una función o detalle.",
      type: "object", visibility: "public", owner: "sample",
      pieces: [
        ["Cris", "Tiene que caber en el bolsillo de una chaqueta."],
        ["Yun", "No necesita pantalla: se comunica con pequeñas vibraciones."],
        ["Biel", "Se alimenta con luz natural."]
      ],
      createdAt: Date.now() - 28800000
    }
  ];

  const $ = (selector) => document.querySelector(selector);
  const grid = $("#project-grid");
  const createDialog = $("#create-modal");
  const detailDialog = $("#detail-modal");
  const pieceDialog = $("#piece-modal");

  let visitorId = getVisitorId();
  let projects = loadProjects();
  let filter = "all";
  let activeProjectId = null;
  let toastTimer;

  function getVisitorId() {
    try {
      let id = localStorage.getItem(CLIENT_KEY);
      if (!id) {
        id = window.crypto && crypto.randomUUID
          ? crypto.randomUUID()
          : "visitor-" + Date.now() + "-" + Math.random().toString(16).slice(2);
        localStorage.setItem(CLIENT_KEY, id);
      }
      return id;
    } catch (error) {
      return "session-" + Math.random().toString(16).slice(2);
    }
  }

  function loadProjects() {
    try {
      const raw = localStorage.getItem(STORE);
      return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(samples));
    } catch (error) {
      console.warn("No se pudieron leer los proyectos guardados.", error);
      return JSON.parse(JSON.stringify(samples));
    }
  }

  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(projects));
      return true;
    } catch (error) {
      toast("No se pudo guardar en este navegador.");
      return false;
    }
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function own(project) {
    return project.owner === visitorId;
  }

  function isVisible(project) {
    return project.visibility === "public" || own(project);
  }

  function count(project) {
    return Math.min(20, project.pieces.length);
  }

  function render() {
    const visible = projects.filter(function (project) {
      if (!isVisible(project)) return false;
      if (filter === "mine") return own(project);
      return filter === "all" || project.type === filter;
    });

    grid.innerHTML = visible.map(function (project, index) {
      const type = TYPES[project.type] || TYPES.world;
      const total = count(project);
      const privacy = project.visibility === "private"
        ? '<span class="private-label">⌑ PRIVADO</span>'
        : '<span>● PÚBLICO</span>';

      return '<article class="project-card">' +
        '<div class="card-art ' + type.art + '">' +
          '<span class="art-index">EXPERIMENTO / ' + String(index + 1).padStart(3, "0") + '</span>' +
          '<span class="art-tag">' + type.label + '</span>' +
          '<span class="art-symbol">' + type.symbol + '</span>' +
        '</div>' +
        '<div class="card-body">' +
          '<div class="card-meta">' + privacy + '<span>·</span><span>20 PLAZAS</span></div>' +
          '<h3>' + esc(project.title) + '</h3>' +
          '<p>' + esc(project.description) + '</p>' +
          '<div class="progress-head"><span>Progreso colectivo</span><strong>' + total + '/20</strong></div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + (total * 5) + '%"></div></div>' +
          '<div class="card-bottom"><div class="faces"><i>✳</i><i>◈</i><i>⌁</i><span>' + total + ' piezas</span></div>' +
          '<button class="card-open" data-open-project="' + esc(project.id) + '">Ver proyecto ↗</button></div>' +
        '</div>' +
      '</article>';
    }).join("");

    $("#empty-state").classList.toggle("hidden", visible.length !== 0);
    grid.classList.toggle("hidden", visible.length === 0);
  }

  function toast(message) {
    const element = $("#toast");
    element.textContent = message;
    element.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      element.classList.remove("show");
    }, 2600);
  }

  function openCreate() {
    $("#create-error").textContent = "";
    createDialog.showModal();
  }

  function closeDialog(id) {
    const dialog = document.getElementById(id);
    if (dialog && dialog.open) dialog.close();
  }

  async function share(project) {
    const message = 'Estoy construyendo "' + project.title + '" con 20 PIEZAS. ¿Te sumas?';
    try {
      if (navigator.share) {
        await navigator.share({
          title: "20 PIEZAS — " + project.title,
          text: message,
          url: window.location.href.split("#")[0] + "#proyectos"
        });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(message + " " + window.location.href.split("#")[0] + "#proyectos");
        toast("Texto copiado. ¡Compártelo!");
      } else {
        toast("Comparte el nombre: " + project.title);
      }
    } catch (error) {
      if (error.name !== "AbortError") toast("No se pudo abrir la opción para compartir.");
    }
  }

  function openDetail(id) {
    const project = projects.find(function (item) { return item.id === id; });
    if (!project || !isVisible(project)) {
      toast("Este proyecto privado no está disponible aquí.");
      return;
    }

    activeProjectId = id;
    const type = TYPES[project.type] || TYPES.world;
    const total = count(project);
    const pieces = project.pieces.map(function (piece, index) {
      return '<div class="piece-row">' +
        '<span class="piece-index">' + String(index + 1).padStart(2, "0") + '</span>' +
        '<div><strong>' + esc(piece[0]) + '</strong><p>' + esc(piece[1]) + '</p></div>' +
      '</div>';
    }).join("");

    $("#detail-content").innerHTML =
      '<div class="detail-category">' + type.label + ' / EXPERIMENTO COLECTIVO</div>' +
      '<h2 class="detail-title">' + esc(project.title) + '</h2>' +
      '<p class="detail-description">' + esc(project.description) + '</p>' +
      '<div class="detail-progress"><div class="progress-head"><span>PIEZAS APORTADAS</span><strong>' + total + ' / 20</strong></div>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + (total * 5) + '%"></div></div></div>' +
      '<div class="detail-list-head"><strong>El mural de ideas</strong><span>' + total + ' de 20</span></div>' +
      '<div class="piece-list">' + (pieces || '<p class="detail-description">Todavía no hay piezas. Puedes aportar la primera.</p>') + '</div>' +
      '<div class="detail-actions">' +
        '<button class="btn btn-acid" id="add-piece" ' + (total >= 20 ? "disabled" : "") + '>' +
          (total >= 20 ? "Experimento completo" : "Aportar mi pieza ↗") +
        '</button>' +
        '<button class="btn btn-outline" id="share-project">Compartir ↗</button>' +
      '</div>' +
      '<p class="detail-footnote">' +
        (project.visibility === "private"
          ? "Proyecto privado: solo aparece en el navegador de quien lo creó en esta demo."
          : "Proyecto público: visible en el catálogo local de esta demo.") +
        ' Los datos aún no se sincronizan entre dispositivos.</p>';

    detailDialog.showModal();

    $("#add-piece")?.addEventListener("click", function () {
      if (total >= 20) return;
      if (project.pieces.some(function (piece) { return piece[2] === visitorId; })) {
        toast("Ya has aportado una pieza a este proyecto.");
        return;
      }
      $("#piece-error").textContent = "";
      detailDialog.close();
      pieceDialog.showModal();
    });

    $("#share-project").addEventListener("click", function () {
      share(project);
    });
  }

  document.querySelectorAll("[data-open-create]").forEach(function (button) {
    button.addEventListener("click", openCreate);
  });

  document.querySelectorAll("[data-close]").forEach(function (button) {
    button.addEventListener("click", function () {
      closeDialog(button.dataset.close);
    });
  });

  document.querySelectorAll(".modal").forEach(function (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  });

  document.querySelectorAll("[data-filter]").forEach(function (button) {
    button.addEventListener("click", function () {
      document.querySelectorAll("[data-filter]").forEach(function (item) {
        item.classList.remove("active");
      });
      button.classList.add("active");
      filter = button.dataset.filter;
      render();
    });
  });

  grid.addEventListener("click", function (event) {
    const button = event.target.closest("[data-open-project]");
    if (button) openDetail(button.dataset.openProject);
  });

  $("#create-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") || "").trim();
    const description = String(data.get("description") || "").trim();
    const type = String(data.get("type") || "world");
    const visibility = data.get("visibility") === "private" ? "private" : "public";

    if (title.length < 5 || description.length < 12) {
      $("#create-error").textContent = "Añade un nombre y una descripción un poco más completos.";
      return;
    }

    const id = window.crypto && crypto.randomUUID
      ? crypto.randomUUID()
      : "project-" + Date.now();

    const project = {
      id: id,
      title: title,
      description: description,
      type: TYPES[type] ? type : "world",
      visibility: visibility,
      owner: visitorId,
      pieces: [],
      createdAt: Date.now()
    };

    projects.unshift(project);
    save();
    event.currentTarget.reset();
    createDialog.close();
    filter = visibility === "private" ? "mine" : "all";
    document.querySelectorAll("[data-filter]").forEach(function (item) {
      item.classList.toggle("active", item.dataset.filter === filter);
    });
    render();
    toast("Experimento creado. Que empiece la colaboración.");
    openDetail(id);
  });

  $("#piece-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const project = projects.find(function (item) { return item.id === activeProjectId; });
    if (!project) return;

    if (count(project) >= 20) {
      $("#piece-error").textContent = "Este experimento ya tiene sus 20 piezas.";
      return;
    }

    if (project.pieces.some(function (piece) { return piece[2] === visitorId; })) {
      $("#piece-error").textContent = "Este navegador ya ha aportado una pieza.";
      return;
    }

    const data = new FormData(event.currentTarget);
    const name = String(data.get("participant") || "").trim();
    const value = String(data.get("piece") || "").trim();

    if (name.length < 2 || value.length < 4) {
      $("#piece-error").textContent = "Escribe un apodo y una aportación antes de enviarla.";
      return;
    }

    project.pieces.push([name, value, visitorId]);
    save();
    event.currentTarget.reset();
    pieceDialog.close();
    render();
    toast("Tu pieza ya forma parte del experimento.");
    openDetail(project.id);
  });

  render();
})();