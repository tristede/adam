(function(){
  if (window.__EDIT_MODE__) document.documentElement.classList.add('edit-mode');
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  var reduceMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  // full-bleed blocks use 100vw, which counts the scrollbar the page content
  // doesn't get — publish the difference so CSS can subtract it
  function setScrollbarVar(){
    var sbw = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--sbw', (sbw > 0 ? sbw : 0) + 'px');
  }
  setScrollbarVar();
  window.addEventListener('resize', setScrollbarVar, { passive: true });
  // a scrollbar can also appear later, once images make the page taller
  if (window.ResizeObserver){
    new ResizeObserver(setScrollbarVar).observe(document.documentElement);
  }

  // small UI marks (never emoji — they'd clash with the site's typography)
  var UI_ICON = {
    star: '<svg class="ui-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    arrowRight: '<svg class="ui-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    arrowLeft: '<svg class="ui-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>',
    external: '<svg class="ui-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16L18 6M9.5 6H18v8.5"/></svg>',
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>',
    filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg>',
    heart: '<svg class="ui-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.2A4 4 0 0 1 12 8a4 4 0 0 1 7 2.8C19 15.6 12 20 12 20z"/></svg>'
  };

  // le projet favori, pour que sa carte le signale comme le fait « Mis en avant » —
  // un groupe peut aussi etre favori (favoriGroupId), auquel cas il prime sur
  // favoriId : voir applyFavori().
  var favoriId = null;
  var favoriGroupId = null;

  var icons = {
    video: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2.5" y="6" width="14" height="12" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M16.5 10.2l5-2.7v9l-5-2.7" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    audio: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 12h2l2.5-6 3 12 2.5-9 2 6H21" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    graphisme: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.6"/><circle cx="8.5" cy="9" r="1.6" stroke="currentColor" stroke-width="1.6"/><path d="M3 16l5-5 4 4 3-3 6 6" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    social: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="6" cy="12" r="2.4" stroke="currentColor" stroke-width="1.6"/><circle cx="18" cy="6" r="2.4" stroke="currentColor" stroke-width="1.6"/><circle cx="18" cy="18" r="2.4" stroke="currentColor" stroke-width="1.6"/><path d="M8.1 10.8L15.9 7.2M8.1 13.2l7.8 3.6" stroke="currentColor" stroke-width="1.6"/></svg>',
    event: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="4.5" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M3 9.5h18M8 3v3M16 3v3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    ecrit: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 20l1-4L16 5l3 3-11 11-4 1z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    web: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.8 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.8-3.8-9s1.3-6.4 3.8-9z" stroke="currentColor" stroke-width="1.6"/></svg>'
  };
  icons.journalisme = '<svg viewBox="0 0 24 24" fill="none"><path d="M4 5h13v14H6a2 2 0 0 1-2-2z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M17 9h3v8a2 2 0 0 1-2 2h-1M7 9h7M7 12.5h7M7 16h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  icons.jeu = '<svg viewBox="0 0 24 24" fill="none"><path d="M7 7h10c3 0 5 10 2 11-2 1-3-3-5-3h-4c-2 0-3 4-5 3-3-1-1-11 2-11Z" stroke="currentColor" stroke-width="1.6"/><path d="M6 11h4M8 9v4" stroke="currentColor" stroke-width="1.6"/><circle cx="16" cy="10" r="1" fill="currentColor"/><circle cx="18" cy="13" r="1" fill="currentColor"/></svg>';
  var mediumLabel = {
    video: 'Vidéo', audio: 'Audio', graphisme: 'Graphisme',
    social: 'Réseaux sociaux', event: 'Événementiel', ecrit: 'Écrit', journalisme: 'Journalisme', web: 'Site web', jeu: 'Jeu'
  };

  // Presets de la page Projets : un clic ouvre tous les projets d'un meme
  // medium (ou portant ce tag), groupes depliés. L'ordre est celui des pastilles.
  var presetOrder = ['web', 'video', 'graphisme', 'audio', 'social', 'event', 'ecrit', 'journalisme', 'jeu'];
  var presetLabel = {
    web: 'Web', video: 'Vidéo', graphisme: 'GFX', audio: 'Audio',
    social: 'Réseaux', event: 'Événementiel', ecrit: 'Écrit', journalisme: 'Journalisme', jeu: 'Jeux'
  };
  function porteLeTagOuMedium(p, t){
    return !t || p.medium === t || (p.tags || []).indexOf(t) !== -1;
  }
  // visible sur l'accueil, dans les groupes et dans la grille par defaut :
  // ni masque, ni « secondaire » (ceux-la ne se trouvent que dans un preset)
  function enAccueil(p){ return !p.hidden && !p.secondary; }

  // Un projet appartient a au plus un groupe. Le lien « retour » le ramene donc
  // a la page de son groupe, ou a la liste generale s'il n'en a pas.
  // Sans groupe, le retour va a la page de SA categorie (perso ou academique
  // — le stage est un groupe, pas une categorie a part).
  function pageForCtx(ctx){
    return (ctx === 'academique' || ctx === 'stage') ? 'projets.html?cat=academique' : 'projets.html?cat=perso';
  }

  function linkForProject(p){
    return p.group ? ('groupe.html?id=' + encodeURIComponent(p.group)) : pageForCtx(p.ctx);
  }

  function detailHref(page, id, returnTo){
    return page + '?id=' + encodeURIComponent(id) + (returnTo ? '&retour=' + encodeURIComponent(returnTo) : '');
  }

  function groupsOf(site){
    return (site && Array.isArray(site.groups)) ? site.groups : [];
  }

  // Parcours borné des parents : les cycles restent sans effet sur le rendu.
  function groupWithin(site, id, ancestor){
    var seen = {};
    while (id && !seen[id]){
      if (id === ancestor) return true;
      seen[id] = true;
      var g = groupsOf(site).filter(function(x){ return x.id === id; })[0];
      id = g && g.parent;
    }
    return false;
  }

  function groupVisible(site, id){
    var seen = {};
    while (id){
      if (seen[id]) return false;
      seen[id] = true;
      var g = groupsOf(site).filter(function(x){ return x.id === id; })[0];
      if (!g) return true;
      if (g.hidden) return false;
      id = g.parent;
    }
    return true;
  }

  function groupProjects(site, projects, id){
    return projects.filter(function(p){ return groupWithin(site, p.group, id); });
  }

  // the thumbnail image: an explicitly chosen one wins, otherwise the first
  // image of the project, otherwise nothing (the generated CSS pattern shows).
  // Assets are the unified model (images / videos / audio, each hideable).
  // Older entries stored images[]/videoUrl/audioUrl separately, so those are
  // folded in here — both shapes keep working, in the site and in /admin.html.
  function assetsOf(obj){
    if (Array.isArray(obj.assets)) return obj.assets;
    var out = [];
    (obj.images || []).forEach(function(u){ out.push({ type: 'image', url: u }); });
    if (obj.videoUrl) out.push({ type: 'video', url: obj.videoUrl });
    if (obj.audioUrl) out.push({ type: 'audio', url: obj.audioUrl });
    return out;
  }
  // in the admin's visual editor everything is rendered — hidden entries
  // included, flagged so the editor can grey them out and offer to unhide.
  function visibleAssets(obj){
    // un carrousel porte `urls` et non `url` : ne garder que ce qui a une `url`
    // le faisait disparaître entièrement
    var all = assetsOf(obj).filter(function(a){
      // un texte n'a ni `url` ni `urls` : ne garder que ce qui pointe vers un
      // fichier le ferait disparaitre, comme c'etait arrive au carrousel
      return a && (a.url || (a.urls && a.urls.length) || a.type === 'text');
    });
    return window.__EDIT_MODE__ ? all : all.filter(function(a){ return !a.hidden; });
  }

  // Pastille annee/periode (coin de la vignette) : une seule annee ("2025"),
  // une periode ("2025-2026"), ou une periode ouverte sur l'annee en cours si
  // le projet/groupe est marque "en cours" — pas besoin de la retoucher chaque
  // 1er janvier.
  function periodLabel(startYear, endYear, current){
    var end = current ? new Date().getFullYear() : (endYear || startYear);
    return (!end || end === startYear) ? String(startYear) : (startYear + '-' + end);
  }
  function projectPeriod(p){
    return periodLabel(p.year, p.yearEnd, p.current);
  }
  // La periode d'un groupe se deduit de ses projets membres (min -> max),
  // plutot que d'etre saisie a part : elle reste juste sans jamais avoir a
  // etre mise a jour a la main quand un projet rejoint ou quitte le groupe.
  function groupPeriod(list){
    if (!list || !list.length) return '';
    var thisYear = new Date().getFullYear();
    var minY = Infinity, maxY = -Infinity;
    list.forEach(function(p){
      if (p.year < minY) minY = p.year;
      var end = p.current ? thisYear : (p.yearEnd || p.year);
      if (end > maxY) maxY = end;
    });
    if (!isFinite(minY)) return '';
    return minY === maxY ? String(minY) : (minY + '-' + maxY);
  }

  // Cadrage d'une miniature (`thumbPos` sur un projet ou un groupe, réglé dans
  // l'admin par glisser / molette) : x, y = point de l'image gardé au centre du
  // cadre, en % (50/50 = centré) ; z = zoom en plus du 115 % de base.
  function thumbStyle(pos, isWeb){
    if (!pos || typeof pos !== 'object') return '';
    var x = isFinite(pos.x) ? +pos.x : 50, y = isFinite(pos.y) ? +pos.y : 50;
    var z = isFinite(pos.z) && pos.z > 0 ? +pos.z : 1;
    var css = 'object-position:' + x + '% ' + y + '%;transform-origin:' + x + '% ' + y + '%;';
    if (!isWeb && z !== 1) css += 'transform:scale(' + (1.15 * z).toFixed(3) + ');';
    return ' style="' + css + '"';
  }
  // Pas de miniature : la carte en fabrique une, fond bleu nuit et titre dans
  // la police des titres du site (Schoolbell), au lieu d'un cadre vide.
  function titleThumb(title){
    return '<span class="thumb-title" aria-hidden="true">' + title + '</span>';
  }
  // Une carte de groupe garde le « cadre web » (capture encadrée, sans zoom)
  // quand son image est la capture d'un de ses projets web — pas seulement
  // quand tous ses projets sont des sites (Daybreak mélange web et jeux).
  // projet : capture encadrée si c'est un site, ou si l'image est une capture
  // encadrée (fichier *-web-frame), quel que soit le médium (ex. Linktree)
  function isWebFrame(p, thumb){
    return !!thumb && (p.medium === 'web' || /web-frame/.test(thumb));
  }
  function groupWebFrame(thumb, list){
    if (!thumb) return false;
    if (/web-frame/.test(thumb)) return true;
    return list.some(function(p){ return p.medium === 'web' && thumbSrc(p) === thumb; });
  }
  // cadrage qui va avec la miniature affichée : celui du projet dont elle vient
  function thumbPosOf(p){ return p.thumbPos || null; }

  function thumbSrc(p){
    if (p.thumb) return p.thumb;
    var firstImg = visibleAssets(p).filter(function(a){ return a.type === 'image'; })[0];
    return firstImg ? firstImg.url : '';
  }

  // texte de l'infobulle d'une carte (voir « Infobulle » plus bas)
  function tipAttr(desc){
    return desc ? ' data-tip="' + String(desc).replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '"' : '';
  }

  function recentlyAdded(item){
    if (!item || !/^\d{4}-\d{2}-\d{2}$/.test(item.newUntil || '')) return false;
    var now = new Date();
    var today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
    return item.newUntil >= today;
  }

  function newBadge(item){
    return recentlyAdded(item) ? '<span class="card-new-badge" aria-label="Projet récemment ajouté">NEW</span>' : '';
  }

  function cardHTML(p, i, returnTo){
    var thumb = thumbSrc(p);
    return (
      '<a class="card" href="' + detailHref('projet.html', p.id, returnTo) + '" data-project-id="' + p.id + '"' +
        (p.hidden ? ' data-project-hidden="1"' : '') +
        (p.secondary ? ' data-project-secondary="1"' : '') +
        tipAttr(p.desc) +
        (p.preview ? ' data-preview="' + String(p.preview).replace(/"/g, '&quot;') + '"' : '') +
        ' style="transition-delay:' + ((i % 8) * 40) + 'ms">' +
        '<div class="thumb' + (thumb ? ' has-img' : '') + (isWebFrame(p, thumb) ? ' web-frame' : '') + '">' +
          (thumb ? '<img class="thumb-img" src="' + thumb + '" alt="' + p.title + '" loading="lazy"' + thumbStyle(thumbPosOf(p), isWebFrame(p, thumb)) + '>' : '') +
          '<span class="year">' + projectPeriod(p) + '</span>' +
          (thumb ? '' : titleThumb(p.title)) +
          '<span class="medium-label">' + (mediumLabel[p.medium] || p.medium) + '</span>' +
        '</div>' +
        '<div class="card-body">' +
          newBadge(p) +
          (p.id === favoriId
            ? '<span class="card-featured-label is-favori">' + UI_ICON.heart + ' Projet favori</span>'
            : (p.featured ? '<span class="card-featured-label">' + UI_ICON.star + ' Mis en avant</span>' : '')) +
          '<h3>' + p.title + '</h3>' +
          '<p class="desc">' + p.desc + '</p>' +
          '<div class="card-tags">' + p.tags.map(function(t){ return '<span class="tag">#' + t + '</span>'; }).join('') + '</div>' +
        '</div>' +
      '</a>'
    );
  }

  // Chaque portfolio a ses couleurs et sa texture. Elles vivent dans les donnees
  // et sont posees en variables CSS : le CSS reste commun, l'apparence non.
  // Une valeur absente laisse celle de la feuille de style, pour qu'un theme
  // incomplet n'efface pas le reste.
  var THEME_VARS = {
    bg: '--bg', bgSoft: '--bg-soft', bgDeep: '--bg-deep',
    accent: '--accent', accentStrong: '--accent-strong', accentSky: '--accent-sky',
    halo: '--halo', text: '--text', cardBg: '--card-bg', cardBorder: '--card-border',
    line: '--line', lineStrong: '--line-strong',
    starRgb: '--star-rgb'
  };

  function applyTheme(theme){
    if (!theme) return;
    var root = document.documentElement;
    Object.keys(THEME_VARS).forEach(function(cle){
      if (theme[cle]) root.style.setProperty(THEME_VARS[cle], theme[cle]);
    });
    // les images se donnent par leur chemin ; on fabrique la valeur CSS ici
    if (theme.bgImage) root.style.setProperty('--bg-image', 'url("' + theme.bgImage + '")');
    if (theme.bgImageVertical) root.style.setProperty('--bg-image-vertical', 'url("' + theme.bgImageVertical + '")');
    if (theme.bgImageOpacity != null) root.style.setProperty('--bg-image-opacity', theme.bgImageOpacity);
    if (theme.starsOpacity != null) root.style.setProperty('--stars-opacity', theme.starsOpacity);
  }

  // ---- liens sociaux personnalisables (sous la bio, page d'accueil) ----
  // icones simplifiees, pas les logos officiels au trait pres — juste de quoi
  // distinguer chaque plateforme au premier coup d'oeil dans le rond de 42px.
  var SOCIAL_ICONS = {
    linkedin: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 8.98h4v12.02H3V8.98zm7 0h3.8v1.64h.05c.53-.98 1.83-2.02 3.77-2.02 4.03 0 4.78 2.53 4.78 5.82v6.58h-4v-5.84c0-1.39-.03-3.18-1.98-3.18-1.98 0-2.29 1.5-2.29 3.08v5.94h-4V8.98z" fill="currentColor"/></svg>',
    instagram: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.6"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor"/></svg>',
    tiktok: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M14 3.5v11a3.3 3.3 0 1 1-2-3.02" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M14 3.5c.35 2.1 1.95 3.75 4 4.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    youtube: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><rect x="2.5" y="6" width="19" height="12" rx="4" stroke="currentColor" stroke-width="1.6"/><path d="M10 9.3l5.5 2.7-5.5 2.7z" fill="currentColor"/></svg>',
    x: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M4.5 4.5l15 15M19.5 4.5l-15 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    facebook: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5h1.65V3.6C15.9 3.5 15 3.4 14 3.4c-2.5 0-4.2 1.5-4.2 4.3v2.2H7v3.1h2.8v8h3.7z" fill="currentColor"/></svg>',
    github: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.833.092-.647.35-1.088.636-1.338-2.221-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.269 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.295 2.747-1.026 2.747-1.026.546 1.378.203 2.397.1 2.65.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" fill="currentColor"/></svg>',
    twitch: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M5 3h15l-1 12-4 4H10l-2 2H6v-2H3V6z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M13 8v4M17 8v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    discord: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><rect x="3" y="9" width="18" height="8" rx="4" stroke="currentColor" stroke-width="1.6"/><path d="M8 11.5v3M6.5 13h3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="16" cy="12" r="1" fill="currentColor"/><circle cx="18" cy="14" r="1" fill="currentColor"/></svg>',
    behance: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M3 7h5.5c1.9 0 3 1 3 2.5 0 1.1-.6 1.8-1.5 2.1 1.2.3 2 1.1 2 2.5 0 1.8-1.4 2.9-3.4 2.9H3V7z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M15 12.2c.2-1.6 1.5-2.7 3.2-2.7 2 0 3.3 1.4 3.3 3.6v.4h-5.4c.1 1.2 1 2 2.2 2 .9 0 1.5-.3 1.9-.9l1.1.9c-.6 1-1.7 1.6-3.1 1.6-2.1 0-3.5-1.5-3.5-3.5v-.1z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M15.5 8h4" stroke="currentColor" stroke-width="1.4"/></svg>',
    email: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M4 6.5l8 6 8-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    custom: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M10.5 13.5a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7l-1.3 1.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M13.5 10.5a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.3-1.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  };
  var SOCIAL_LABELS = { linkedin:'LinkedIn', instagram:'Instagram', tiktok:'TikTok', youtube:'YouTube', x:'X (Twitter)', facebook:'Facebook', github:'GitHub', twitch:'Twitch', discord:'Discord', behance:'Behance', email:'Email' };

  // reconstruit les icones a chaque rendu (au lieu d'en garder en dur dans la
  // page) : ajouter/retirer un reseau dans /admin.html suffit, aucune page a
  // toucher. L'email est une entree comme une autre (platform:'email') : son
  // adresse vient de site.contactEmail plutot que d'un champ url a elle.
  function applySocialLinks(site){
    document.querySelectorAll('.social-row').forEach(function(row){
      row.querySelectorAll('[data-social-link]').forEach(function(el){ el.remove(); });
      (site.socialLinks || []).forEach(function(link, i){
        var isEmail = link.platform === 'email';
        var url = isEmail ? (site.contactEmail ? 'mailto:' + site.contactEmail : '') : link.url;
        if (!url) return;
        var a = document.createElement('a');
        a.setAttribute('data-social-link', '1');
        a.setAttribute('data-social-index', i);
        a.setAttribute('data-social-platform', link.platform);
        a.href = url;
        if (!isEmail){ a.target = '_blank'; a.rel = 'noopener'; }
        var label = link.platform === 'custom' ? (link.label || 'Lien') : (SOCIAL_LABELS[link.platform] || link.platform);
        a.setAttribute('aria-label', label);
        a.innerHTML = SOCIAL_ICONS[link.platform] || SOCIAL_ICONS.custom;
        row.appendChild(a);
      });
    });
  }

  // Reseaux propres a UN projet ou UN groupe (Instagram du club, TikTok de
  // l'artiste...), sous sa description. Memes icones que la rangee de l'accueil
  // mais un tableau `socialLinks` porte par le projet/groupe lui-meme. Pour
  // l'email, `url` est ici l'adresse (pas de site.contactEmail : il s'agit de
  // celle du projet). Hors edition, rien du tout s'il n'y a aucun lien ; en
  // edition la rangee reste la pour recevoir le bouton "+ Reseau".
  function ownerSocialHTML(owner){
    var links = (owner && Array.isArray(owner.socialLinks)) ? owner.socialLinks : [];
    var items = links.map(function(l, i){
      var raw = String(l.url || '').trim();
      if (!raw) return '';
      var isEmail = l.platform === 'email';
      var url = isEmail ? 'mailto:' + raw.replace(/^mailto:/i, '') : raw;
      var label = l.platform === 'custom' ? (l.label || 'Lien') : (SOCIAL_LABELS[l.platform] || l.platform);
      return '<a data-social-link="1" data-social-index="' + i + '" href="' + url.replace(/"/g, '&quot;') + '"' +
        (isEmail ? '' : ' target="_blank" rel="noopener"') +
        ' aria-label="' + String(label).replace(/"/g, '&quot;') + '">' +
        (SOCIAL_ICONS[l.platform] || SOCIAL_ICONS.custom) + '</a>';
    }).join('');
    if (!items && !window.__EDIT_MODE__) return '';
    return '<div class="detail-social" data-owner-social>' + items + '</div>';
  }

  function applySiteTexts(site){
    applyTheme(site.theme);

    // Le nom du proprietaire vit dans les donnees, plus dans le balisage : c'est
    // ce qui permet a une copie du depot de devenir le portfolio de quelqu'un
    // d'autre sans toucher a une seule page.
    if (site.owner){
      document.querySelectorAll('.logo').forEach(function(el){ el.textContent = site.owner; });
      document.title = document.title.replace(/Adam/g, site.owner);
      // On ne remplace que du TEXTE : reecrire l'innerHTML detruirait
      // l'element qui porte l'annee, deja rempli au chargement.
      document.querySelectorAll('footer .foot-left span').forEach(function(el){
        Array.prototype.forEach.call(el.childNodes, function(n){
          if (n.nodeType === 3 && n.nodeValue.indexOf('Adam') !== -1){
            n.nodeValue = n.nodeValue.replace(/Adam/g, site.owner);
          }
        });
      });
    }

    // Le prenom et le surtitre etaient ecrits en dur dans la page : toute copie
    // du depot s'ouvrait donc sur « Adam ». Un surtitre vide se retire au lieu
    // de laisser celui d'un autre.
    var owner = document.getElementById('js-owner');
    if (owner && site.owner) owner.textContent = site.owner;
    var kicker = document.getElementById('js-kicker');
    if (kicker){
      if (site.kicker) kicker.textContent = site.kicker;
      else if (site.kicker === '') kicker.remove();
    }

    var roleMain = document.getElementById('js-role-main');
    var roleAccent = document.getElementById('js-role-accent');
    if (roleMain && site.roleMain) roleMain.textContent = site.roleMain;
    if (roleAccent && site.roleAccent) roleAccent.textContent = site.roleAccent;

    var bioEl = document.getElementById('js-bio');
    if (bioEl && site.bio) bioEl.innerHTML = site.bio.split('\n').join('<br>');

    document.querySelectorAll('[data-about-index]').forEach(function(el){
      var idx = +el.getAttribute('data-about-index');
      if (site.aboutParagraphs && site.aboutParagraphs[idx] != null){
        el.innerHTML = site.aboutParagraphs[idx].split('\n').join('<br>');
      }
    });

    // En-tetes de section (accueil) : du texte simple, sauf le titre qui garde
    // le dernier mot en degrade — meme convention que les titres de projet.
    [['js-featured-kicker', 'featuredKicker'], ['js-featured-sub', 'featuredSub'],
     ['js-parcours-kicker', 'parcoursKicker'], ['js-parcours-sub', 'parcoursSub'],
     ['js-about-kicker', 'aboutKicker']].forEach(function(paire){
      var el = document.getElementById(paire[0]);
      if (el && site[paire[1]]) el.textContent = site[paire[1]];
    });
    [['js-featured-title', 'featuredTitle'], ['js-parcours-title', 'parcoursTitle'],
     ['js-about-title', 'aboutTitle']].forEach(function(paire){
      var el = document.getElementById(paire[0]);
      if (el && site[paire[1]]) el.innerHTML = titleWithAccent(site[paire[1]]);
    });

    applySocialLinks(site);
  }

  function applyFavori(site, projects){
    var container = document.getElementById('js-favori');
    if (!container) return;
    // un groupe favori prime sur un projet favori — les deux champs sont
    // mutuellement exclusifs, voir admin.html
    var g = groupsOf(site).filter(function(x){ return x.id === site.favoriGroupId && groupVisible(site, x.id); })[0];
    if (g){
      var membres = groupProjects(site, projects.filter(function(x){ return enAccueil(x) && groupVisible(site, x.group); }), g.id);
      applyFavoriGroup(container, g, membres);
      return;
    }
    var shown = projects.filter(function(x){ return !x.hidden && groupVisible(site, x.group); });
    var p = shown.filter(function(x){ return x.id === site.favoriProjectId; })[0] || shown.filter(enAccueil)[0] || shown[0];
    if (!p){ container.closest('.projects-section').style.display = 'none'; return; }
    var thumb = thumbSrc(p);
    // the whole card is the link — the pill inside is only a visual cue, so it
    // stays a <span> (an <a> inside an <a> is invalid and breaks the click)
    container.setAttribute('href', detailHref('projet.html', p.id, 'index.html#js-favori'));
    container.setAttribute('data-project-id', p.id);
    container.removeAttribute('data-group-id');
    container.innerHTML =
      '<div class="thumb' + (thumb ? ' has-img' : '') + (isWebFrame(p, thumb) ? ' web-frame' : '') + '">' +
        (thumb ? '<img class="thumb-img" src="' + thumb + '" alt="' + p.title + '" loading="lazy"' + thumbStyle(thumbPosOf(p), isWebFrame(p, thumb)) + '>' : '') +
        '<span class="year">' + projectPeriod(p) + '</span>' +
        (thumb ? '' : titleThumb(p.title)) +
      '</div>' +
      '<div class="body">' +
        '<span class="kicker" style="color:#86efac;font-size:13px;font-weight:600;letter-spacing:0.04em;">Projet favori</span>' +
        '<h2>' + p.title + '</h2>' +
        '<p class="desc">' + p.desc + '</p>' +
        '<div class="card-tags">' + p.tags.map(function(t){ return '<span class="tag">#' + t + '</span>'; }).join('') + '</div>' +
        '<span class="pill-btn" style="width:fit-content;">Voir le projet ' + UI_ICON.arrowRight + '</span>' +
      '</div>';
  }

  // Le favori vise un groupe entier plutot qu'un projet unique : meme carte
  // (id="js-favori"), mais elle ouvre la page du groupe et compte ses projets
  // au lieu d'en montrer un seul.
  function applyFavoriGroup(container, g, list){
    var thumb = g.thumb || (list[0] ? thumbSrc(list[0]) : '');
    var n = list.length;
    container.setAttribute('href', detailHref('groupe.html', g.id, 'index.html#js-favori'));
    container.setAttribute('data-group-id', g.id);
    container.removeAttribute('data-project-id');
    container.innerHTML =
      '<div class="thumb' + (thumb ? ' has-img' : '') + (groupWebFrame(thumb, list) ? ' web-frame' : '') + '">' +
        (thumb ? '<img class="thumb-img" src="' + thumb + '" alt="' + g.title + '" loading="lazy"' + thumbStyle(g.thumb ? g.thumbPos : (list[0] ? thumbPosOf(list[0]) : null)) + '>' : '') +
        (thumb ? '' : titleThumb(g.title)) +
        '<span class="period">' + groupPeriod(list) + '</span>' +
        '<span class="year">' + n + ' projet' + (n > 1 ? 's' : '') + '</span>' +
      '</div>' +
      '<div class="body">' +
        '<span class="kicker" style="color:var(--text-faint);font-size:13px;font-weight:600;letter-spacing:0.04em;">Groupe favori</span>' +
        '<h2>' + g.title + '</h2>' +
        '<p class="desc">' + (g.desc || '') + '</p>' +
        '<span class="pill-btn" style="width:fit-content;">Voir le groupe ' + UI_ICON.arrowRight + '</span>' +
      '</div>';
  }

  function renderTimeline(items){
    var container = document.getElementById('js-timeline');
    if (!container || !items) return;
    container.innerHTML = items.map(function(t){
      return '<div class="timeline-item' + (t.current ? ' current' : '') + '">' +
        '<span class="timeline-year">' + t.year + '</span>' +
        '<div class="timeline-content">' +
          '<h3>' + t.title + '</h3>' +
          '<p>' + t.desc + '</p>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  // site.sections alimente 2 endroits a la fois : les 2 cartes de nav de
  // l'accueil (data-section-card) et l'en-tete des 2 pages de listing
  // (data-section-head) — un seul point d'edition pour un contenu qui, avant,
  // etait duplique en dur a 3 endroits.
  function applySections(site){
    var sections = Array.isArray(site.sections) ? site.sections : [];
    function parId(id){ return sections.filter(function(s){ return s.id === id; })[0]; }

    document.querySelectorAll('[data-section-card]').forEach(function(el){
      var s = parId(el.getAttribute('data-section-card'));
      if (!s) return;
      var t = el.querySelector('.nc-title'); if (t && s.title) t.textContent = s.title;
      var sub = el.querySelector('.nc-sub'); if (sub && s.desc) sub.textContent = s.desc;
    });

    document.querySelectorAll('[data-section-head]').forEach(function(el){
      var s = parId(el.getAttribute('data-section-head'));
      if (!s) return;
      var k = el.querySelector('.kicker'); if (k && s.kicker) k.textContent = s.kicker;
      var h = el.querySelector('h1'); if (h && s.title) h.textContent = s.title;
      var p = el.querySelector('p'); if (p && s.desc) p.textContent = s.desc;
    });
  }

  // "Cœur de métier" / "Également" : groupe libre, pas une paire figee — le
  // regroupement se fait a l'affichage, dans l'ordre de premiere apparition.
  function renderSkills(site){
    var host = document.getElementById('js-skills');
    var skills = Array.isArray(site.skills) ? site.skills : [];
    if (!host || !skills.length) return;   // sans donnees, le HTML statique de secours reste affiche
    var ordre = [], parGroupe = {};
    skills.forEach(function(s, i){
      var g = s.group || '';
      if (!parGroupe[g]){ parGroupe[g] = []; ordre.push(g); }
      parGroupe[g].push({ s: s, i: i });
    });
    host.innerHTML = ordre.map(function(g){
      return '<div class="skill-block">' +
        (g ? '<h4>' + g + '</h4>' : '') +
        // sur le site public : juste les noms, en pastilles (le texte est deja
        // a gauche) ; l'editeur garde les cartes completes pour modifier les details
        (window.__EDIT_MODE__ ? '' : '<div class="skill-chips' + (parGroupe[g].length === 4 ? '' : ' skills-list') + '">' + (parGroupe[g].length === 4 ? '<svg class="skill-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g class="stars-hard"><path d="M 13 8 L 30 20 L 40 34 L 43 49 L 76 47 L 80 72 L 47 77 L 43 49"/></g><g class="stars-soft"><path d="M 48 8 L 28 18 L 37 32 L 48 47 L 58 62 L 62 78 L 48 92"/></g></svg><i class="star-dot stars-hard" style="left:40%;top:34%" aria-hidden="true"></i><i class="star-dot stars-hard" style="left:43%;top:49%" aria-hidden="true"></i><i class="star-dot stars-hard" style="left:80%;top:72%" aria-hidden="true"></i><i class="star-dot stars-soft" style="left:28%;top:18%" aria-hidden="true"></i><i class="star-dot stars-soft" style="left:48%;top:47%" aria-hidden="true"></i><i class="star-dot stars-soft" style="left:62%;top:78%" aria-hidden="true"></i>' : '')) +
        parGroupe[g].map(function(entry){
          var s = entry.s;
          if (!window.__EDIT_MODE__){
            return '<span class="skill-chip" data-skill-index="' + entry.i + '" title="' + String(s.detail || '').replace(/"/g, '&quot;') + '">' + (s.name || '') + '</span>';
          }
          return '<div class="skill-card" data-skill-index="' + entry.i + '">' +
            '<div class="name">' + (s.name || '') + '</div>' +
            '<div class="detail">' + (s.detail || '') + '</div>' +
          '</div>';
        }).join('') +
        (window.__EDIT_MODE__ ? '' : '</div>') +
      '</div>';
    }).join('');
  }

  // L'encart reste dans le DOM (dimme) en mode edition meme desactive, pour
  // pouvoir le rallumer — comme un groupe ou un projet masque.
  function applyStageCta(site){
    var host = document.getElementById('js-stage-cta');
    if (!host) return;
    var cta = site.stageCta || {};
    var masque = cta.enabled === false;
    if (masque && !window.__EDIT_MODE__){ host.remove(); return; }
    host.toggleAttribute('data-stage-cta-hidden', masque);
    var k = document.getElementById('js-stage-cta-kicker'); if (k) k.textContent = cta.kicker || '';
    var t = document.getElementById('js-stage-cta-title'); if (t) t.textContent = cta.title || '';
    var p = document.getElementById('js-stage-cta-text'); if (p) p.textContent = cta.text || '';
  }

  // Les liens directs gardent le groupe ou la catégorie comme repli.
  function backLabelFor(site, p){
    if (p.group){
      var g = groupsOf(site).filter(function(x){ return x.id === p.group; })[0];
      if (g) return 'Retour — ' + g.title;
    }
    return (p.ctx === 'academique' || p.ctx === 'stage') ? 'Retour — Projets académiques' : 'Retour — Projets perso';
  }

  function contextualBack(site){
    var from = urlParams.get('retour');
    if (window.__EDIT_MODE__ || !from || !/^(index|projets|groupe)\.html(?:[?#]|$)/.test(from)) return null;
    var target = new URL(from, location.href);
    var page = from.split(/[?#]/)[0];
    var query = target.searchParams.toString();
    var label = 'Retour — Projets';
    if (page === 'groupe.html'){
      var group = groupsOf(site).find(function(g){ return g.id === target.searchParams.get('id'); });
      if (!group || !groupVisible(site, group.id)) return null;
      label = 'Retour — ' + group.title;
    } else if (page === 'index.html'){
      label = target.hash === '#outils' ? 'Retour — Outils pour les créateurs' : 'Retour — Accueil';
    } else if (target.searchParams.get('tag') === 'social'){
      label = 'Retour — Community management';
    }
    return { href:page + (query ? '?' + query : '') + target.hash, label:label };
  }

  // parses a YouTube/Vimeo URL into an embeddable iframe; anything else
  // (direct .mp4/.webm link) falls back to a plain <video> tag.
  // TikTok ne donne pas une adresse mais un <blockquote> accompagne d'un script.
  // Ce script n'a pas sa place ici : il injecterait du code tiers dans la page.
  // On extrait donc l'identifiant — `data-video-id` s'il est la, sinon celui du
  // lien — et on integre par l'iframe officielle, qui se suffit a elle-meme.
  // Coller le bloc entier fonctionne ainsi, comme l'adresse seule.
  function tiktokId(url){
    var m = String(url || '').match(/data-video-id=["'](\d+)["']/) ||
            String(url || '').match(/tiktok\.com\/(?:@[\w.-]+\/video|embed(?:\/v2)?)\/(\d+)/);
    return m ? m[1] : null;
  }

  function videoEmbedHTML(url, aspect){
    var tk = tiktokId(url) ? [null, tiktokId(url)] : null;
    if (tk){
      // La page de TikTok centre sa carte sur un fond blanc et ne l'elargit pas
      // au-dela d'une certaine taille : lui donner un cadre plus large ne fait
      // qu'ajouter du blanc sur les cotes, et rien ici ne peut restyler une
      // iframe d'un autre domaine. On l'affiche donc a la largeur ou sa carte
      // remplit le cadre, puis on agrandit l'ensemble comme une image. Le
      // facteur est pose par le mur, seul a connaitre la largeur reelle.
      return '<div class="tiktok-shell">' +
        '<iframe class="tiktok-embed-frame" src="https://www.tiktok.com/embed/v2/' + tk[1] + '" ' +
          'title="Vidéo TikTok" allow="encrypted-media;" allowfullscreen loading="lazy"></iframe>' +
      '</div>';
    }
    var yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/);
    if (yt){
      return '<iframe src="https://www.youtube.com/embed/' + yt[1] + '" title="Vidéo du projet" ' +
        'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
    }
    // Twitch : chaîne (direct, ou écran « hors ligne »), rediffusion ou clip.
    // Le lecteur exige le nom du site qui l'affiche (parent=), sinon il refuse.
    if (/twitch\.tv/.test(url)){
      var parent = 'parent=' + encodeURIComponent(location.hostname || 'adam.nocturnz.xyz');
      var clip = url.match(/(?:clips\.twitch\.tv\/|\/clip\/)([\w-]+)/);
      var vod = url.match(/twitch\.tv\/videos\/(\d+)/);
      var chan = url.match(/twitch\.tv\/([\w]+)\/?(?:$|\?)/);
      var src = clip ? 'https://clips.twitch.tv/embed?clip=' + clip[1] + '&' + parent
              : vod ? 'https://player.twitch.tv/?video=' + vod[1] + '&' + parent + '&autoplay=false'
              : chan ? 'https://player.twitch.tv/?channel=' + chan[1] + '&' + parent + '&autoplay=false&muted=true'
              : '';
      if (src) return '<iframe src="' + src + '" title="Vidéo Twitch" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe>';
    }
    var vimeo = url.match(/vimeo\.com\/(\d+)/);
    if (vimeo){
      return '<iframe src="https://player.vimeo.com/video/' + vimeo[1] + '" title="Vidéo du projet" ' +
        'allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
    }
    return '<video controls playsinline preload="metadata" src="' + url + '"' +
      (aspect ? ' style="aspect-ratio:' + aspect + '"' : '') + '></video>';
  }

  // SoundCloud links get the official embeddable player; anything else
  // (direct .mp3/.wav link) falls back to a plain <audio> tag.
  function audioEmbedHTML(url){
    if (/soundcloud\.com\//.test(url)){
      return '<iframe scrolling="no" frameborder="no" allow="autoplay" loading="lazy" ' +
        'src="https://w.soundcloud.com/player/?url=' + encodeURIComponent(url) + '&color=%237fc4ff&auto_play=false&show_user=true"></iframe>';
    }
    return '<audio controls src="' + url + '"></audio>';
  }

  // shared by the main project and each of its sub-projects: gallery of
  // images, then video embed, then audio embed — whichever are present.
  function mediaBlocksHTML(obj){
    var all = assetsOf(obj);
    var list = visibleAssets(obj);
    // the index within the *full* list is what the editor needs to act on
    function attrs(a){
      var i = all.indexOf(a);
      // `pos` : position choisie a la main, en pixels de composition (REF_WIDTH).
      // Absente, le contenu se range tout seul dans la place restante.
      var p = a.pos;
      var pinned = (p && isFinite(p.x) && isFinite(p.y) && isFinite(p.w))
        ? ' data-pos="' + p.x + ',' + p.y + ',' + p.w + '"' : '';
      // `pile` : les images qui portent le même nom se regroupent en une pile
      // façon post-it (voir packWall). Les contenus qu'on manipule (vidéo,
      // carrousel, PDF…) restent seuls pour rester utilisables.
      var pile = (a.type === 'image' && a.pile) ? ' data-pile="' + String(a.pile).replace(/"/g, '&quot;') + '"' : '';
      var readable = (pile && a.pileReadable) ? ' data-pile-readable' : '';
      // `z` : plan choisi à la main (devant / derrière) quand des contenus placés
      // à la main se chevauchent
      var z = isFinite(a.z) ? ' data-z="' + (+a.z) + '"' : '';
      return ' data-asset-index="' + i + '"' + pinned + pile + readable + z + (a.hidden ? ' data-asset-hidden="1"' : '');
    }
    // three preset widths per asset; medium is the default
    function sizeClass(a){ return ' size-' + (a.size || 'md'); }
    // Légende facultative sous un contenu. Sur le site, elle n'existe que si
    // elle a quelque chose à dire ; dans l'éditeur, elle est toujours là, même
    // vide, parce que c'est elle qu'on clique pour l'écrire.
    function captionHTML(a, tag){
      var text = (a.caption || '').trim();
      if (!text && !window.__EDIT_MODE__) return '';
      tag = tag || 'p';
      return '<' + tag + ' class="asset-caption' + (text ? '' : ' is-empty') + '" data-asset-caption>' +
        text + '</' + tag + '>';
    }
    var photoN = 0;   // fait varier scotch et inclinaison d'une tuile à l'autre

    // Un seul mur, une seule règle : quel que soit son type, un contenu est une
    // tuile dont la LARGEUR vient de sa taille S/M/L. Les tuiles se rangent
    // côte à côte et passent à la ligne quand la place manque. Auparavant seules
    // les photos suivaient cette règle ; tout le reste s'empilait en colonne,
    // et S/M/L n'avait aucun effet sur un document en ligne.
    function wallItemHTML(a){
      var n = photoN++ % 4;
      if (a.type === 'doc'){
        return '<div class="detail-docwrap' + sizeClass(a) + '"' + attrs(a) + '>' +
          docEmbedHTML(a.url, a.pages) + captionHTML(a) + '</div>';
      }
      // Carrousel : plusieurs photos dans un seul bloc, comme un post Instagram
      // conçu pour se feuilleter. Même lecteur que le PDF converti.
      if (a.type === 'carousel'){
        var shots = (a.urls || []).filter(Boolean);
        if (!shots.length) return '';
        return '<div class="detail-carousel' + sizeClass(a) + '"' + attrs(a) + '>' +
          pagedViewerHTML(shots, 'Photo') + captionHTML(a) + '</div>';
      }
      if (a.type === 'beforeafter'){
        var pair = (a.urls || []).filter(Boolean);
        if (pair.length !== 2) return '';
        return '<div class="detail-comparison' + sizeClass(a) + (a.aspect === '16/9' ? ' is-wide' : '') + '"' + attrs(a) + '>' +
          '<div class="comparison-viewer" style="--split:50%">' +
            '<img class="comparison-before" src="' + pair[0] + '" alt="Avant" draggable="false">' +
            '<img class="comparison-after" src="' + pair[1] + '" alt="Après" draggable="false">' +
            '<span class="comparison-label comparison-label-before">Avant</span><span class="comparison-label comparison-label-after">Après</span>' +
            '<span class="comparison-divider" aria-hidden="true"><span>‹ ›</span></span>' +
            '<input class="comparison-range" type="range" min="0" max="100" value="50" aria-label="Comparer les images avant et après">' +
          '</div>' + captionHTML(a) + '</div>';
      }
      if (a.type === 'video'){
        // le format vertical de TikTok demande une largeur a lui : la classe le
        // signale au style, qui ne peut pas deviner ce que contient l'iframe
        var tik = tiktokId(a.url) ? ' has-tiktok' : '';
        var ratio = /^([1-9]\d*)\s*\/\s*([1-9]\d*)$/.exec(a.aspect || '');
        var nativePortrait = ratio && +ratio[2] > +ratio[1] ? ' has-vertical' : '';
        var aspect = ratio ? ratio[1] + '/' + ratio[2] : '';
        return '<div class="detail-embed photo photo-' + n + tik + nativePortrait + sizeClass(a) + '"' + attrs(a) + '>' +
          videoEmbedHTML(a.url, aspect) + captionHTML(a) + '</div>';
      }
      if (a.type === 'audio'){
        return '<div class="detail-audio' + sizeClass(a) + '"' + attrs(a) + '>' +
          audioEmbedHTML(a.url) + captionHTML(a) + '</div>';
      }
      // Les videos importees d'Adobe Portfolio sont des assets "web" dont l'URL
      // est un lecteur Adobe : ce n'est pas un site a apercevoir, c'est une
      // video. On la cadre donc comme les autres (ratio de la video, pas les
      // 520 px fixes d'un apercu de site, qui ajoutaient des bandes noires).
      // Le ratio ("16/9", "9/16") est enregistre dans `a.aspect` : l'iframe est
      // d'un autre domaine, on ne peut pas le lire d'ici.
      if (a.type === 'web' && /ccv\.adobe\.io\//.test(a.url || '')){
        var asp = /^\d+\s*\/\s*\d+$/.test(a.aspect || '') ? a.aspect.replace(/\s/g, '') : '16/9';
        var parts = asp.split('/');
        var vertical = +parts[1] > +parts[0] ? ' has-vertical' : '';
        return '<div class="detail-embed photo photo-' + n + vertical + sizeClass(a) + '"' + attrs(a) + '>' +
          '<iframe src="' + a.url + '" title="Vidéo du projet" style="aspect-ratio:' + asp + '" ' +
            'allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>' +
          captionHTML(a) + '</div>';
      }
      if (a.type === 'web'){
        return '<div class="detail-webwrap' + sizeClass(a) + '"' + attrs(a) + '>' +
          websiteEmbedHTML(a.url) + captionHTML(a) + '</div>';
      }
      // Un bloc de texte est une tuile du mur comme une autre : on peut le
      // placer, le dimensionner et le glisser a cote d'une affiche pour la
      // commenter. Les sauts de ligne saisis sont conserves.
      if (a.type === 'text'){
        var body = String(a.text || '');
        if (!body.trim() && !window.__EDIT_MODE__) return '';
        var align = ['left', 'right'].indexOf(a.align) !== -1 ? a.align : 'center';
        return '<div class="detail-textwrap align-' + align + sizeClass(a) + '"' + attrs(a) + '>' +
          '<div class="asset-text' + (body.trim() ? '' : ' is-empty') + '" data-asset-text>' +
            body +
          '</div>' + captionHTML(a) +
        '</div>';
      }
      // each photo is its own "taped to the wall" figure — the wrapper also
      // gives the admin editor a host for its per-asset controls.
      // Pas de `loading="lazy"` ici, et c'est volontaire : le mur a besoin de la
      // hauteur reelle de chaque image pour placer les suivantes. Une image
      // differee mesure zero, le mur se calcule donc ecrase, et l'image placee
      // dans ce mur ecrase ne declenche jamais son chargement — chacune attend
      // l'autre, et plus rien ne s'affiche. `decoding="async"` garde le decodage
      // hors du fil principal, sans differer la requete.
      return '<figure class="photo photo-' + n + sizeClass(a) + '"' + attrs(a) + '>' +
        '<img src="' + a.url + '" alt="' + obj.title + '" decoding="async" draggable="false">' +
        captionHTML(a, 'figcaption') +
      '</figure>';
    }

    if (!list.length) return '';
    // Un contenu explicitement centré occupe sa propre rangée sans imposer
    // de placement fixe aux autres affiches ni casser leur mur.
    var groups = [], pending = [];
    function flush(){ if (pending.length){ groups.push('<div class="detail-gallery">' + pending.join('') + '</div>'); pending = []; } }
    list.forEach(function(a){
      var html = wallItemHTML(a);
      if (a.center === true){ flush(); groups.push('<div class="detail-gallery detail-gallery-centered">' + html + '</div>'); }
      else pending.push(html);
    });
    flush();
    return groups.join('');
  }

  // live preview of an external site the project links to — many sites block
  // being framed (X-Frame-Options/CSP), which fails silently, so the direct
  // link is always shown alongside as a guaranteed way to actually see it.
  function websiteEmbedHTML(link){
    return '<div class="detail-site-embed">' +
      '<iframe src="' + link + '" title="Aperçu du site" loading="lazy" referrerpolicy="no-referrer"></iframe>' +
      '<p class="detail-embed-caption">Aperçu en direct — si rien ne s\'affiche ci-dessus, ce site bloque l\'intégration ; ' +
        '<a href="' + link + '" target="_blank" rel="noopener">ouvre-le directement ' + UI_ICON.external + '</a>.</p>' +
    '</div>';
  }

  // Une pile d'images qu'on feuilleuille, une seule à l'écran, avec nos propres
  // commandes. Sert au PDF converti comme au carrousel : c'est le même geste, et
  // dupliquer la mécanique aurait fait deux lecteurs à maintenir au lieu d'un.
  // `noun` ne change que les libellés lus par les lecteurs d'écran.
  function pagedViewerHTML(pages, noun){
    noun = noun || 'Page';
    return '<div class="detail-doc doc-viewer" data-doc-pages="' + encodeURIComponent(JSON.stringify(pages)) + '"' +
        ' data-doc-noun="' + noun + '">' +
      // les commandes vivent DANS la scène : c'est elle qui épouse l'image,
      // alors que le lecteur, lui, occupe toute la largeur disponible
      '<div class="doc-stage">' +
        '<img src="' + pages[0] + '" alt="' + noun + ' 1" draggable="false">' +
        '<button class="doc-nav doc-prev" type="button" aria-label="' + noun + ' précédente">' + UI_ICON.prev + '</button>' +
        '<button class="doc-nav doc-next" type="button" aria-label="' + noun + ' suivante">' + UI_ICON.next + '</button>' +
        '<button class="doc-nav doc-full" type="button" aria-label="Afficher en plein écran">' + UI_ICON.expand + '</button>' +
      '</div>' +
      '<div class="doc-bar"><span class="doc-count">1 / ' + pages.length + '</span></div>' +
    '</div>';
  }

  // Documents: PDFs embed natively in every modern browser; Google Docs/Slides/
  // Sheets have a /preview form; Office files have no native embed, so they get
  // routed through Microsoft's public viewer.
  // Aucun lien de repli sous l'intégration : le visiteur ne doit pas être invité
  // à quitter le portfolio. La contrepartie est assumée — si l'hébergeur refuse
  // l'intégration, le cadre reste vide. La parade est de convertir le document
  // en pages avec le bouton « PDF », qui ne dépend alors plus de personne.
  function docEmbedHTML(url, pages){
    // Converted at upload: show the pages as plain images. No browser PDF
    // viewer means no toolbar we can't style, and the same look everywhere.
    if (pages && pages.length) return pagedViewerHTML(pages, 'Page');

    // Google fournit un bloc <iframe …> tout fait, qu'on colle plus volontiers
    // que l'adresse seule : on en extrait le src plutôt que de ne rien afficher.
    var embedded = String(url || '').match(/<iframe[^>]+src=["']([^"']+)["']/i);
    if (embedded) url = embedded[1];

    var lower = url.toLowerCase();
    var src = null;

    // Lien « Publier sur le web » : /<type>/d/e/<jeton>/pub. À tester AVANT la
    // forme /d/<id>, dont la capture ramasserait le « e » du chemin et
    // fabriquerait une URL morte (/document/d/e/preview) — c'était le bug.
    // C'est aussi la meilleure forme à intégrer : Google sert alors le document
    // en HTML nu, sans sa barre d'outils ni son cadre de visionneuse.
    var GDOC_EMBED = {
      document: '/pub?embedded=true',
      spreadsheets: '/pubhtml?widget=true&headers=false',
      presentation: '/embed?start=false&loop=false&delayms=3000'
    };
    var gpub = url.match(/docs\.google\.com\/(document|presentation|spreadsheets)\/d\/e\/([\w-]+)/);
    var gdoc = url.match(/docs\.google\.com\/(document|presentation|spreadsheets)\/d\/([\w-]+)/);
    if (gpub){
      src = 'https://docs.google.com/' + gpub[1] + '/d/e/' + gpub[2] + GDOC_EMBED[gpub[1]];
    } else if (gdoc){
      src = 'https://docs.google.com/' + gdoc[1] + '/d/' + gdoc[2] + '/preview';
    } else if (/\.pdf($|\?|#)/.test(lower)){
      // hide the built-in PDF chrome where the browser honours it (Chrome,
      // Edge); Firefox and Safari ignore these and keep their own toolbar.
      src = url + (url.indexOf('#') === -1 ? '#toolbar=0&navpanes=0&scrollbar=0&view=FitH' : '');
    } else if (/\.(docx?|pptx?|xlsx?)($|\?|#)/.test(lower)){
      src = 'https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(url);
    }

    if (!src){
      return '<div class="detail-doc">' +
        '<a class="btn btn-primary" href="' + url + '" target="_blank" rel="noopener">Ouvrir le document ' + UI_ICON.external + '</a>' +
      '</div>';
    }
    // Pas de mention sous le document ni de lien de repli : rien ne doit inviter
    // le visiteur à quitter le portfolio, comme pour le lecteur de PDF.
    // `is-embed` distingue ce cas du lecteur paginé : les deux sont des
    // `.detail-doc`, mais seul celui-ci est une intégration, et il lui faut son
    // propre scotch — le lecteur paginé tient le sien de `.doc-viewer`.
    return '<div class="detail-doc is-embed">' +
      '<iframe src="' + src + '" title="Document" loading="lazy"></iframe>' +
    '</div>';
  }

  function subProjectsHTML(list){
    if (!list || !list.length) return '';
    // Pas de titre « Sections » sur le site : « section » est le vocabulaire de
    // l'éditeur, pas celui du visiteur. Ce qu'il doit voir, c'est le titre que
    // la section porte — « Multipage stratégique » — et c'est donc lui qu'on met
    // en avant.
    return '<div class="detail-subprojects">' +
      list.map(function(sp){
        return '<div class="subproject">' +
          (sp.medium ? '<span class="tag">' + (mediumLabel[sp.medium] || sp.medium) + '</span>' : '') +
          '<h2 class="subproject-title">' + sp.title + '</h2>' +
          (sp.desc ? '<p class="detail-desc">' + sp.desc + '</p>' : '') +
          (sp.link ? '<a class="pill-btn" href="' + sp.link + '" target="_blank" rel="noopener">Voir ' + UI_ICON.external + '</a>' : '') +
          mediaBlocksHTML(sp) +
        '</div>';
      }).join('') +
    '</div>';
  }

  // Les deux anciennes adresses restent valides après la fusion de la fiche Echo Nexus.
  function redirectLegacyEchoNexus(id, site, projects){
    if (window.__EDIT_MODE__ || ['carte-visite-echo-nexus', 'dei-identite-visuelle'].indexOf(id) === -1) return false;
    var destination = projects.find(function(p){ return p.id === 'dei-identite-echonexus'; });
    if (!destination || destination.hidden || !groupVisible(site, destination.group)) return false;
    window.location.replace('projet.html?id=' + encodeURIComponent(destination.id));
    return true;
  }

  function renderProjectDetail(site, projects){
    var container = document.getElementById('js-project-detail');
    if (!container) return;
    // normally the id comes from the query string; a preview frame with no
    // URL of its own (the admin's visual editor) passes it in directly.
    var id = window.__PROJECT_ID__ || new URLSearchParams(window.location.search).get('id');
    var p = projects.filter(function(x){ return x.id === id && (window.__EDIT_MODE__ || (!x.hidden && groupVisible(site, x.group))); })[0];

    if (!p && groupsOf(site).some(function(g){ return g.id === id && (window.__EDIT_MODE__ || groupVisible(site, g.id)); })){
      window.location.replace('groupe.html?id=' + encodeURIComponent(id));
      return;
    }
    if (!p){
      if (redirectLegacyEchoNexus(id, site, projects)) return;
      document.title = 'Projet introuvable';
      container.innerHTML =
        '<div class="wrap" style="padding:80px 0; text-align:center;">' +
          '<h1 style="font-family:var(--font-display); font-size:22px; margin-bottom:12px;">Projet introuvable</h1>' +
          '<p style="color:var(--text-dim); margin-bottom:24px;">Ce projet n\'existe plus ou le lien est incorrect.</p>' +
          '<a class="pill-btn" href="/">' + UI_ICON.arrowLeft + ' Retour à l\'accueil</a>' +
        '</div>';
      return;
    }

    document.title = p.title;

    var back = contextualBack(site) || { href:linkForProject(p), label:backLabelFor(site, p) };
    container.innerHTML =
      '<div class="wrap detail-wrap">' +
        '<a class="pill-btn back-link" href="' + back.href + '">' + UI_ICON.arrowLeft + ' ' + back.label + '</a>' +
        '<div class="detail-meta-row">' +
          (p.medium === 'social' ? '' : '<span class="tag">' + (mediumLabel[p.medium] || p.medium) + '</span>') +
          '<span class="tag">' + projectPeriod(p) + '</span>' +
          (p.featured ? '<span class="tag tag-featured">' + UI_ICON.star + ' Mis en avant</span>' : '') +
        '</div>' +
        '<h1 class="detail-title">' + p.title + '</h1>' +
        '<div class="card-tags detail-tags">' + p.tags.map(function(t){ return '<span class="tag">#' + t + '</span>'; }).join('') + '</div>' +
        (p.desc || window.__EDIT_MODE__ ? '<p class="detail-desc">' + (p.desc || '') + '</p>' : '') +
        ownerSocialHTML(p) +
        (p.link ? '<a class="btn btn-primary" href="' + p.link + '" target="_blank" rel="noopener">Visiter le site ' + UI_ICON.external + '</a>' : '') +
        // `embed` est un choix explicite fait depuis l'editeur (case a cocher
        // / confirmation), pas deduit de `medium` : beaucoup de liens (profil
        // TikTok/Instagram, ref externe) bloquent l'integration et ne
        // laisseraient qu'un grand cadre blanc a la place d'une vraie preview
        // si elle s'affichait par defaut.
        (p.link && p.embed ? websiteEmbedHTML(p.link) : '') +
        mediaBlocksHTML(p) +
        // la description longue vit dans le corps, apres le visuel fort : en
        // tete de page, seule la phrase courte accompagne le titre
        (p.longDesc || window.__EDIT_MODE__
          ? '<div class="detail-body"><p class="detail-desc detail-long">' + (p.longDesc || '') + '</p></div>'
          : '') +
        subProjectsHTML(p.subProjects) +
      '</div>';

    initDocViewers(container);
    initLightbox(container);
    initWall(container);
  }

  // ---- Le mur de posters ----------------------------------------------------
  // En flex, une rangée est aussi haute que son plus grand élément : une photo
  // courte ne peut pas remonter à côté d'un document haut, ce qui creuse de
  // grands vides. Aucune propriété CSS ne fait mieux ici — `columns`, qui serait
  // le réflexe, crée un contexte de fragmentation qui rogne le scotch sur Safari
  // et casse l'affichage sur Firefox (bug déjà rencontré, ne pas y revenir).
  //
  // On place donc chaque élément soi-même, en gardant sa largeur fixe : on
  // cherche l'endroit le plus haut où il tient, de gauche à droite. C'est le
  // remplissage qu'on attend d'un vrai mur d'affiches.
  var GAP_X = 38, GAP_Y = 46, STEP = 4;   // STEP : finesse du calcul, en pixels
  // Pas de largeur de reference figee : une position est enregistree en pixels
  // reels. Le mur ne se met a l'echelle que si la composition ne rentre pas —
  // sinon ce que l'on compose n'est pas ce que voit l'ecran d'a cote, et
  // epingler la premiere affiche la ferait changer de taille sans raison.
  var MIN_CANVAS = 900;   // en dessous, la composition devient illisible : on empile
  // largeur a laquelle la carte de TikTok remplit son cadre, sans blanc sur les cotes
  var TIKTOK_BASE_W = 325, TIKTOK_BASE_H = 578;

  function readPos(el){
    var raw = el.getAttribute('data-pos');
    if (!raw) return null;
    var n = raw.split(',').map(Number);
    if (n.length < 3 || n.some(isNaN)) return null;
    return { x: n[0], y: n[1], w: n[2] };
  }

  // Le cadre TikTok est rendu a taille fixe puis agrandi pour remplir sa tuile.
  // A faire avant toute sortie anticipee : sur mobile le mur ne se calcule pas,
  // et le cadre resterait a 325 px dans une colonne plus large.
  function scaleTiktokFrames(gallery){
    gallery.querySelectorAll('.tiktok-shell').forEach(function(shell){
      var w = shell.offsetWidth;
      if (w) shell.style.setProperty('--tk-scale', w / TIKTOK_BASE_W);
    });
  }

  function packWall(gallery){
    if (gallery.classList.contains('detail-gallery-centered')) return;
    var items = Array.prototype.slice.call(gallery.children);
    if (!items.length) return;
    scaleTiktokFrames(gallery);

    // mesurer en flux naturel : les largeurs viennent des tailles S/M/L
    gallery.classList.remove('is-packed');
    items.forEach(function(el){
      el.style.left = el.style.top = el.style.width = '';
      el.style.zIndex = '';
      el.classList.remove('is-piled', 'is-piled-under');
      el.style.removeProperty('--tilt');
    });

    var style = getComputedStyle(gallery);
    var width = gallery.clientWidth
      - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);

    var anyPinned = items.some(function(el){ return !!readPos(el); });
    // Sous MIN_CANVAS la composition devient trop petite pour se lire : on rend
    // la main au flux naturel, qui empile dans l'ordre des contenus.
    if (anyPinned && width < MIN_CANVAS) return;

    // La composition ne se reduit que si elle deborde. Tant qu'elle rentre,
    // l'echelle vaut 1 et rien ne change de taille — ni en composant, ni en
    // epinglant la premiere affiche.
    var reach = 0;
    items.forEach(function(el){
      var p = readPos(el);
      if (p && p.x + p.w > reach) reach = p.x + p.w;
    });
    var scale = (anyPinned && reach > width) ? width / reach : 1;

    // Les elements epingles prennent d'abord leur place ; les autres se rangent
    // ensuite dans ce qui reste. C'est ce qui permet d'ajouter une photo sans
    // avoir a la placer, sans jamais deranger une composition faite a la main.
    var pinned = [], loose = [];
    items.forEach(function(el){
      var pos = readPos(el);
      if (pos){
        el.style.width = (pos.w * scale) + 'px';
        pinned.push({ el: el, x: pos.x * scale, y: pos.y * scale, w: pos.w * scale });
      } else {
        loose.push({ el: el, off: parseFloat(getComputedStyle(el).marginTop) || 0 });
      }
    });
    // l'editeur a besoin de la meme echelle pour convertir un geste de souris en
    // position enregistree : la lui faire deviner reintroduirait l'ecart
    gallery.setAttribute('data-scale', scale);

    if (!anyPinned){
      // une seule colonne : le flux naturel fait deja l'affaire, et empiler
      // a la main priverait le mobile de sa mise en page fluide
      var widest = Math.max.apply(null, loose.map(function(b){ return b.el.offsetWidth; }));
      // (les piles se superposent même en une seule colonne : pas de sortie)
      if (width < widest * 2 + GAP_X && !gallery.querySelector('[data-pile]')) return;
    }

    // En mode toile, TOUT est a l'echelle de la composition — y compris ce qui
    // n'a pas ete place a la main. Sans ca une affiche epinglee et sa voisine
    // automatique ne seraient pas dans le meme repere, et deplacer la seconde
    // changerait sa taille au passage.
    if (anyPinned && scale !== 1){
      loose.forEach(function(b){ b.el.style.width = (b.el.offsetWidth * scale) + 'px'; });
    }

    // les hauteurs se lisent apres avoir fixe les largeurs
    pinned.forEach(function(p){ p.h = p.el.offsetHeight; });
    loose.forEach(function(b){ b.w = b.el.offsetWidth; b.h = b.el.offsetHeight; });

    // Piles façon post-it (sans placement à la main) : les images d'une même
    // pile sont assemblées en un bloc — chacune posée en léger chevauchement sur la précédente,
    // légèrement tournée, la dernière au-dessus — puis le bloc se range comme
    // une seule tuile, avec plus d'air autour qu'entre deux tuiles seules.
    var TILTS = [-2.8, 2.2, -1.5, 2.8, -2.2, 1.5];
    var HEIGHTS = [1, 0.84, 0.92];
    var OFFSETS = [0.05, 0.30, 0];
    if (!anyPinned){
      var blocks = [], byPile = Object.create(null);
      loose.forEach(function(b){
        var name = b.el.getAttribute('data-pile');
        if (!name){ blocks.push(b); return; }
        if (!byPile[name]){ byPile[name] = { off: b.off, members: [], pile: true }; blocks.push(byPile[name]); }
        byPile[name].members.push(b);
      });
      function layoutPile(blk){
        var advance = 0, right = 0, bottom = 0;
        var tallest = Math.max.apply(null, blk.members.map(function(m){ return m.h; }));
        blk.members.forEach(function(m, k){
          if (k){
            var prev = blk.members[k - 1];
            var smallerWidth = Math.min(prev.w, m.w);
            advance += prev.w + (blk.readable ? smallerWidth * 0.09 : -Math.min(44, smallerWidth * 0.15));
          }
          m.rx = advance;
          m.ry = tallest * OFFSETS[k % OFFSETS.length];
          right = Math.max(right, m.rx + m.w);
          bottom = Math.max(bottom, m.ry + m.h);
        });
        blk.w = right; blk.h = bottom;
      }
      blocks.forEach(function(blk){
        if (!blk.pile) return;
        if (blk.members.length === 1){
          // une pile d'une seule image redevient une tuile normale
          var only = blk.members[0];
          blk.el = only.el; blk.w = only.w; blk.h = only.h; blk.pile = false;
          return;
        }
        blk.readable = blk.members.some(function(m){ return m.el.hasAttribute('data-pile-readable'); });
        var photoHeights = blk.members.map(function(m){
          var img = m.el.querySelector('img');
          m.ratio = img && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 0;
          return m.ratio ? m.w / m.ratio : 0;
        }).filter(Boolean).sort(function(a, b){ return a - b; });
        var typicalHeight = photoHeights[Math.floor(photoHeights.length / 2)];
        blk.members.forEach(function(m, k){
          m.el.classList.add('is-piled');
          if (k < blk.members.length - 1) m.el.classList.add('is-piled-under');
          m.el.style.zIndex = String(2 + k);
          var tilt = TILTS[k % TILTS.length];
          m.el.style.setProperty('--tilt', (blk.readable ? tilt / 3 : tilt) + 'deg');
          if (m.ratio && typicalHeight){
            m.w = typicalHeight * HEIGHTS[k % HEIGHTS.length] * m.ratio;
            m.el.style.width = m.w + 'px';
          }
          m.h = m.el.offsetHeight;
        });
        layoutPile(blk);
        var room = Math.max(1, width - 36);
        // Réduire les images ensemble pour garder une seule rangée.
        if (blk.w > room){
          var factor = room / blk.w;
          blk.members.forEach(function(m){
            m.w *= factor;
            m.el.style.width = m.w + 'px';
            m.h = m.el.offsetHeight;
          });
          layoutPile(blk);
        }
      });
      loose = blocks;
    }

    var rects = pinned.map(function(p){ return { x: p.x, y: p.y, w: p.w, h: p.h }; });
    function collides(x, y, w, h){
      for (var i = 0; i < rects.length; i++){
        var r = rects[i];
        if (x < r.x + r.w + GAP_X && r.x < x + w + GAP_X &&
            y < r.y + r.h + GAP_Y && r.y < y + h + GAP_Y) return true;
      }
      return false;
    }

    var placed = pinned.map(function(p){ return { el: p.el, left: p.x, top: p.y }; });
    var hasPiles = loose.some(function(b){ return b.pile; });
    var rowGap = 38;
    var rowBottom = 0;
    var pairedIndex = -1;
    loose.forEach(function(b, index){
      if (hasPiles){
        if (index === pairedIndex) return;
        var rowTop = rowBottom + (rowBottom ? rowGap : 18);
        var next = loose[index + 1];
        if (!b.pile && next && !next.pile && b.el.matches('.detail-carousel') &&
            next.el.matches('.detail-carousel') && b.w + next.w + GAP_X <= width){
          // Les carrousels consécutifs partagent une rangée centrée s'ils tiennent à leur taille normale.
          var pairLeft = (gallery.clientWidth - b.w - next.w - GAP_X) / 2;
          placed.push({ el: b.el, left: pairLeft, top: rowTop });
          placed.push({ el: next.el, left: pairLeft + b.w + GAP_X, top: rowTop + 12 });
          rowBottom = rowTop + Math.max(b.h, next.h + 12);
          pairedIndex = index + 1;
          return;
        }
        var left = (gallery.clientWidth - b.w) / 2;
        if (b.pile){
          b.members.forEach(function(m){
            placed.push({ el: m.el, left: left + m.rx, top: rowTop + m.ry });
          });
        } else {
          placed.push({ el: b.el, left: left, top: rowTop });
        }
        rowBottom = rowTop + b.h;
        return;
      }
      // hauteurs candidates : le haut, et le bas de chaque element deja pose —
      // une place libre commence toujours juste sous quelque chose
      var ys = [0];
      rects.forEach(function(r){ ys.push(r.y + r.h + GAP_Y); });
      ys.sort(function(a, c){ return a - c; });
      var bestX = 0, bestY = Infinity;
      for (var yi = 0; yi < ys.length && bestY === Infinity; yi++){
        for (var x = 0; x + b.w <= width; x += STEP){
          if (!collides(x, ys[yi], b.w, b.h)){ bestX = x; bestY = ys[yi]; break; }
        }
      }
      if (bestY === Infinity){ bestY = Math.max.apply(null, ys); bestX = 0; }
      var top = bestY + b.off;
      placed.push({ el: b.el, left: bestX, top: top });
      rects.push({ x: bestX, y: top, w: b.w, h: b.h });
    });

    var usedRight = 0, usedBottom = 0;
    rects.forEach(function(r){
      if (r.x + r.w > usedRight) usedRight = r.x + r.w;
      if (r.y + r.h > usedBottom) usedBottom = r.y + r.h;
    });

    // Un mur libre reste calé à gauche : recentrer déplacerait une composition
    // dès qu'on ajoute un contenu ailleurs. Le mur automatique, lui, se centre
    // comme avant.
    var shift = anyPinned || hasPiles ? 0 : Math.max(0, (width - usedRight) / 2);
    gallery.classList.add('is-packed');
    placed.forEach(function(p){
      p.el.style.left = (p.left + shift) + 'px';
      p.el.style.top = p.top + 'px';
      var z = p.el.getAttribute('data-z');
      if (z !== null && z !== '') p.el.style.zIndex = String(10 + (+z));
    });
    gallery.style.height = (hasPiles ? rowBottom : usedBottom) + 'px';
  }

  function initWall(scope){
    scope.querySelectorAll('.detail-gallery').forEach(function(gallery){
      var pending = null;
      function repack(){
        clearTimeout(pending);
        pending = setTimeout(function(){ packWall(gallery); }, 60);
      }
      repack();

      // Une image qui arrive, une page de PDF qu'on tourne, une police qui se
      // charge : tout cela change une hauteur, donc le placement.
      // L'observateur de tailles couvre les trois — replacer ne change aucune
      // taille, il n'y a donc pas de boucle.
      if (window.ResizeObserver){
        var ro = new ResizeObserver(repack);
        Array.prototype.forEach.call(gallery.children, function(el){ ro.observe(el); });
      }
      // Et par-dessus, l'événement `load` de chaque image. C'est redondant une
      // fois les images en cache, mais c'est le premier affichage — images
      // encore vides, donc hautes de zéro — qui produisait un mur tassé et des
      // affiches superposées. Mieux vaut deux déclencheurs qu'un silence.
      Array.prototype.forEach.call(gallery.querySelectorAll('img'), function(im){
        if (!im.complete) im.addEventListener('load', repack, { once: true });
      });
      window.addEventListener('resize', repack);
      window.addEventListener('load', repack);
    });
  }

  // Paged document viewer: one page shown at a time, images preloaded lazily
  // as the reader advances.
  document.addEventListener('input', function(e){
    if (e.target.classList.contains('comparison-range')){
      e.target.parentNode.style.setProperty('--split', e.target.value + '%');
    }
  });

  function initDocViewers(scope){
    scope.querySelectorAll('.doc-viewer').forEach(function(v){
      var pages;
      try { pages = JSON.parse(decodeURIComponent(v.getAttribute('data-doc-pages'))); }
      catch(e){ return; }
      if (!pages || pages.length < 1) return;

      var img = v.querySelector('.doc-stage img');
      var count = v.querySelector('.doc-count');
      var prev = v.querySelector('.doc-prev');
      var next = v.querySelector('.doc-next');
      var full = v.querySelector('.doc-full');
      var i = 0;

      var noun = v.getAttribute('data-doc-noun') || 'Page';

      function show(n){
        i = Math.max(0, Math.min(pages.length - 1, n));
        img.src = pages[i];
        img.alt = noun + ' ' + (i + 1);
        count.textContent = (i + 1) + ' / ' + pages.length;
        prev.disabled = (i === 0);
        next.disabled = (i === pages.length - 1);
        // warm the neighbouring page so paging feels instant
        var ahead = pages[i + 1];
        if (ahead){ var p = new Image(); p.src = ahead; }
      }
      prev.addEventListener('click', function(){ show(i - 1); });
      next.addEventListener('click', function(){ show(i + 1); });
      v.addEventListener('keydown', function(e){
        if (e.key === 'ArrowLeft') show(i - 1);
        if (e.key === 'ArrowRight') show(i + 1);
      });

      // Pages open full-screen exactly like a photo. Paging inside the overlay
      // reports back through `show`, so closing it leaves the reader on the
      // page you stopped at rather than snapping back. The button matters as
      // much as the click: on touch there is no cursor to hint at it.
      if (!window.__EDIT_MODE__){
        var openFull = function(){ lightbox().open(pages, i, show); };
        img.style.cursor = 'zoom-in';
        img.addEventListener('click', openFull);
        if (full) full.addEventListener('click', openFull);
      } else if (full){
        full.remove();
      }

      v.tabIndex = 0;
      show(0);

      function markReady(){ v.classList.add('is-ready'); }
      if (img.complete && img.naturalWidth) markReady();
      else img.addEventListener('load', markReady, { once: true });
    });
  }

  // Full-screen viewer, shared by the galleries and the document reader: one
  // overlay for the whole page, built the first time something needs it.
  // Right-click, dragging and the long-press "save image" menu are suppressed
  // inside it — this discourages casual copying, it is NOT real protection
  // (a screenshot or the browser's dev tools still get the file).
  var lightboxAPI = null;
  function lightbox(){
    if (lightboxAPI) return lightboxAPI;

    var box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML =
      '<button class="lightbox-close" type="button" aria-label="Fermer">' + UI_ICON.close + '</button>' +
      '<button class="lightbox-nav lightbox-prev" type="button" aria-label="Précédent">' + UI_ICON.prev + '</button>' +
      '<img alt="" draggable="false">' +
      '<button class="lightbox-nav lightbox-next" type="button" aria-label="Suivant">' + UI_ICON.next + '</button>';
    document.body.appendChild(box);

    var imgEl = box.querySelector('img');
    var srcs = [];
    var index = 0;
    var onChange = null;

    function show(i){
      index = (i + srcs.length) % srcs.length;
      imgEl.src = srcs[index];
      var multiple = srcs.length > 1;
      box.querySelector('.lightbox-prev').style.display = multiple ? '' : 'none';
      box.querySelector('.lightbox-next').style.display = multiple ? '' : 'none';
      if (onChange) onChange(index);
    }
    function close(){
      box.classList.remove('is-open');
      box.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      onChange = null;
    }

    box.querySelector('.lightbox-close').addEventListener('click', close);
    box.querySelector('.lightbox-prev').addEventListener('click', function(e){ e.stopPropagation(); show(index - 1); });
    box.querySelector('.lightbox-next').addEventListener('click', function(e){ e.stopPropagation(); show(index + 1); });
    box.addEventListener('click', function(e){ if (e.target === box) close(); });
    box.addEventListener('contextmenu', function(e){ e.preventDefault(); });
    box.addEventListener('dragstart', function(e){ e.preventDefault(); });
    document.addEventListener('keydown', function(e){
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });

    lightboxAPI = {
      open: function(list, start, sync){
        srcs = list;
        onChange = null;              // the opening frame is not a page change
        show(start || 0);
        onChange = sync || null;
        box.classList.add('is-open');
        box.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }
    };
    return lightboxAPI;
  }

  // ---------- Visionneuse du CV ----------
  // Les boutons « CV » (a[data-cv-viewer]) ouvrent le CV en plein écran au
  // lieu de le télécharger : image du CV avec ses liens cliquables posés
  // dessus (images/cv/cv.json, relevés par tools/generate_cv.py),
  // et trois actions : télécharger (nom de fichier propre), imprimer (la
  // version claire, imprimée seule) et fermer. #cv dans l'URL l'ouvre aussi.
  var CV_FILE_NAME = 'CV Etudiant COM - Adam Karroum - ISFSC.pdf';
  var cvViewerAPI = null;
  function cvViewer(){
    if (cvViewerAPI) return cvViewerAPI;
    var DL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/></svg>';
    var PRINT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/></svg>';

    var box = document.createElement('div');
    box.className = 'cv-viewer';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'CV d’Adam');
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML =
      '<div class="cv-viewer-bar">' +
        '<a class="pill-btn cv-viewer-dl" href="cv.pdf" download="' + CV_FILE_NAME + '" aria-label="Télécharger le CV (PDF)">' + DL_ICON + '<span>Télécharger</span></a>' +
        '<button class="pill-btn cv-viewer-print" type="button" aria-label="Imprimer le CV">' + PRINT_ICON + '<span>Imprimer</span></button>' +
        '<button class="lightbox-close cv-viewer-close" type="button" aria-label="Fermer">' + UI_ICON.close + '</button>' +
      '</div>' +
      '<div class="cv-viewer-scroll">' +
        '<div class="cv-viewer-page">' +
          '<img src="" alt="CV d’Adam : expériences, formations, compétences et projets" draggable="false">' +
        '</div>' +
      '</div>';
    document.body.appendChild(box);

    // feuille d'impression : seule chose imprimée quand on passe par le bouton
    var sheet = document.createElement('div');
    sheet.className = 'cv-print-sheet';
    sheet.innerHTML = '<img alt="" src="">';
    document.body.appendChild(sheet);

    var page = box.querySelector('.cv-viewer-page');
    var img = page.querySelector('img');
    var closeBtn = box.querySelector('.cv-viewer-close');
    var opener = null;
    
    // images/cv/cv.json : liens du PDF (en % de la page) + empreintes des
    // images, écrits par tools/generate_cv.py
    var metaPromise = null;
    function loadMeta(){
      if (metaPromise) return metaPromise;
      metaPromise = fetch('images/cv/cv.json', { cache: 'no-cache' })
        .then(function(r){ return r.ok ? r.json() : {}; })
        .catch(function(){ return {}; });
      metaPromise.then(function(meta){
        (meta.links || []).forEach(function(l){
          var a = document.createElement('a');
          a.className = 'cv-viewer-link';
          // liens du site : relatifs, même onglet ; le reste : nouvel onglet
          var local = l.url.replace(/^https:\/\/adam\.nocturnz\.xyz\//, '');
          a.href = local;
          if (local === l.url){ a.target = '_blank'; a.rel = 'noopener'; }
          a.style.left = l.x + '%'; a.style.top = l.y + '%';
          a.style.width = l.w + '%'; a.style.height = l.h + '%';
          a.setAttribute('aria-label', local === l.url ? l.url : 'Voir sur le site');
          // le lien « Version imprimable » du PDF imprime directement ici
          if (/cv-clair\.pdf$/.test(local)){
            a.setAttribute('data-cv-print-link', '');
            a.addEventListener('click', function(e){ e.preventDefault(); print(); });
          }
          page.appendChild(a);
        });
      });
      return metaPromise;
    }

    // Imprimer : la visionneuse passe d'abord à la version blanche (ce qui
    // sortira vraiment de l'imprimante, toutes les fenêtres d'impression
    // n'ont pas d'aperçu), puis la fenêtre d'impression s'ouvre. Dès qu'elle
    // se ferme (imprimé ou annulé), retour à la version web.
    function whenLoaded(el, cb){
      if (el.complete && el.naturalWidth) return cb();
      el.addEventListener('load', cb, { once: true });
      el.addEventListener('error', cb, { once: true });
    }
    function print(){
      var sImg = sheet.querySelector('img');
      loadMeta().then(function(meta){
        var src = 'images/cv/cv-clair.webp?v=' + (meta.vPrint || '');
        if (sImg.getAttribute('src') !== src) sImg.src = src;
        box.classList.add('is-print');
        if (img.getAttribute('src') !== src) img.src = src;
        whenLoaded(img, function(){
          whenLoaded(sImg, function(){
            // laisse le navigateur peindre la version blanche avant la fenêtre
            requestAnimationFrame(function(){ requestAnimationFrame(function(){
              document.documentElement.classList.add('cv-printing');
              window.print();
              // window.print() rend la main quand la fenêtre se ferme (imprimé
              // ou annulé) ; afterprint fait pareil là où print() ne bloque pas
              setTimeout(afterPrint, 300);
            }); });
          });
        });
      });
    }
    // fenêtre d'impression fermée (imprimé ou annulé) : retour à la version web
    function backToWeb(){
      if (!box.classList.contains('is-print')) return;
      box.classList.remove('is-print');
      loadMeta().then(function(meta){ img.src = 'images/cv/cv.webp?v=' + (meta.v || ''); });
    }
    function afterPrint(){
      document.documentElement.classList.remove('cv-printing');
      backToWeb();
    }
    window.addEventListener('afterprint', afterPrint);

    function close(){
      if (!box.classList.contains('is-open')) return;
      backToWeb();
      box.classList.remove('is-open');
      box.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (location.hash === '#cv' && history.replaceState){
        history.replaceState(null, '', location.pathname + location.search);
      }
      if (opener && opener.focus) opener.focus();
      opener = null;
    }

    closeBtn.addEventListener('click', close);
    box.querySelector('.cv-viewer-print').addEventListener('click', print);
    box.addEventListener('click', function(e){
      if (e.target === box || e.target.classList.contains('cv-viewer-scroll')) close();
    });
    img.addEventListener('contextmenu', function(e){ e.preventDefault(); });
    document.addEventListener('keydown', function(e){
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape'){ e.preventDefault(); close(); return; }
      if (e.key === 'Tab'){
        // garde le focus dans la visionneuse
        var f = [].slice.call(box.querySelectorAll('a[href], button'));
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
      }
    });

    cvViewerAPI = {
      open: function(from){
        opener = from || document.activeElement;
        loadMeta().then(function(meta){
          if (!img.getAttribute('src')) img.src = 'images/cv/cv.webp?v=' + (meta.v || '');
        });
        box.classList.add('is-open');
        box.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        box.querySelector('.cv-viewer-scroll').scrollTop = 0;
        closeBtn.focus({ preventScroll: true });
        if (location.hash !== '#cv' && history.replaceState){
          history.replaceState(null, '', '#cv');
        }
      },
      close: close
    };
    return cvViewerAPI;
  }
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[data-cv-viewer]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    cvViewer().open(a);
  });
  if (location.hash === '#cv') cvViewer().open();
  window.addEventListener('hashchange', function(){
    if (location.hash === '#cv') cvViewer().open();
  });

  // Click any gallery image to view it full-screen.
  function initLightbox(scope){
    // in the editor a click on an image belongs to the editing controls
    if (window.__EDIT_MODE__) return;
    var gallery = scope.querySelectorAll('.detail-gallery figure.photo > img');
    if (!gallery.length) return;

    var srcs = Array.prototype.map.call(gallery, function(im){ return im.getAttribute('src'); });
    gallery.forEach(function(im, i){
      im.style.cursor = 'zoom-in';
      im.setAttribute('tabindex', '0');
      im.setAttribute('role', 'button');
      im.setAttribute('aria-label', 'Agrandir l’image : ' + (im.alt || 'visuel du projet'));
      var open = function(){ lightbox().open(srcs, i); };
      im.addEventListener('click', open);
      im.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(); } });
    });
  }

  // Le dégradé portait sur un mot choisi à la main dans le HTML. Le titre étant
  // désormais du texte libre, c'est le dernier mot qui le reçoit : on garde
  // l'effet sans demander de balises à qui écrit le titre.
  function titleWithAccent(title){
    var words = String(title || '').trim().split(/\s+/);
    if (words.length < 2) return '<span class="grad-text">' + (words[0] || '') + '</span>';
    var last = words.pop();
    return words.join(' ') + ' <span class="grad-text">' + last + '</span>';
  }

  // Une entite — un club, une agence — rassemble plusieurs projets sous une
  // seule carte. Meme habillage qu'un projet pour que la grille reste homogene,
  // mais elle ouvre la page du groupe au lieu d'un projet.
  // apercu des projets d'un groupe, affiche au survol du badge « N projets »
  function membersAttr(list){
    if (!list.length) return '';
    var data = { n: list.length, m: list.slice(0, 6).map(function(p){ return { t: p.title, s: thumbSrc(p) }; }) };
    return ' data-members="' + JSON.stringify(data).replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '"';
  }

  function groupTagsHTML(list, links){
    var counts = Object.create(null), labels = Object.create(null), order = [];
    list.forEach(function(p){
      var tags = (p.tags && p.tags.length) ? p.tags : (p.medium === 'social' ? [] : [mediumLabel[p.medium] || p.medium]);
      var seen = Object.create(null);
      tags.forEach(function(tag){
        if (!tag) return;
        var key = sansAccent(tag);
        if (seen[key]) return;
        seen[key] = true;
        if (!counts[key]){ counts[key] = 0; labels[key] = tag; order.push(key); }
        counts[key]++;
      });
    });
    order.sort(function(a, b){ return counts[b] - counts[a]; });
    if (!links) order = order.slice(0, 4);
    if (!order.length) return '';
    return '<div class="card-tags' + (links ? ' detail-tags' : '') + '">' + order.map(function(key){
      var tag = String(labels[key]);
      var text = tag.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      return links ? '<a class="tag" href="projets.html?tag=' + encodeURIComponent(tag) + '">#' + text + '</a>' : '<span class="tag">#' + text + '</span>';
    }).join('') + '</div>';
  }

  // Libellé en bas de la miniature d'un groupe : « Web » quand tous ses
  // projets visibles sont des sites (Nocturnz, TristeJeu), sinon « Groupe ».
  function groupMediumLabel(list){
    var shown = list.filter(function(p){ return !p.hidden; });
    if (shown.length && shown.every(function(p){ return p.medium === 'web'; })) return presetLabel.web;
    return 'Groupe';
  }
  function groupCardHTML(g, list, i, returnTo){
    var thumb = g.thumb || (list[0] ? thumbSrc(list[0]) : '');
    // Un groupe se lit comme un paquet de cartes : deux feuilles decalees
    // derriere la carte. `.card` masque ce qui deborde, d'ou le conteneur —
    // sans lui les feuilles seraient rognees par la carte elle-meme.
    return (
      '<div class="card-deck">' +
      '<a class="card card-group" href="' + detailHref('groupe.html', g.id, returnTo) + '"' +
        ' data-group-id="' + g.id + '"' +
        (g.hidden ? ' data-group-hidden="1"' : '') +
        tipAttr(g.desc) +
        ' style="transition-delay:' + ((i % 8) * 40) + 'ms">' +
        '<div class="thumb' + (thumb ? ' has-img' : '') + (groupWebFrame(thumb, list) ? ' web-frame' : '') + '">' +
          (thumb ? '<img class="thumb-img" src="' + thumb + '" alt="' + g.title + '" loading="lazy"' + thumbStyle(g.thumb ? g.thumbPos : (list[0] ? thumbPosOf(list[0]) : null)) + '>' : '') +
        (thumb ? '' : titleThumb(g.title)) +
          '<span class="period">' + groupPeriod(list) + '</span>' +
          '<span class="year"' + membersAttr(list) + '>' + list.length + ' projet' + (list.length > 1 ? 's' : '') + '</span>' +
          '<span class="medium-label">' + groupMediumLabel(list) + '</span>' +
        '</div>' +
        '<div class="card-body">' +
          newBadge(g) +
          (g.id === favoriGroupId
            ? '<span class="card-featured-label is-favori">' + UI_ICON.heart + ' Groupe favori</span>'
            : (g.featured ? '<span class="card-featured-label">' + UI_ICON.star + ' Mis en avant</span>' : '')) +
          '<h3>' + g.title + '</h3>' +
          '<p class="desc">' + (g.desc || '') + '</p>' +
          groupTagsHTML(list, false) +
        '</div>' +
      '</a>' +
      '<span class="deck-sheet deck-sheet-1" aria-hidden="true"></span>' +
      '<span class="deck-sheet deck-sheet-2" aria-hidden="true"></span>' +
      '</div>'
    );
  }

  // Une seule grille : les groupes d'abord, puis les projets qui n'appartiennent
  // a aucune entite. Un projet range dans un groupe n'apparait pas deux fois.
  // Un tag filtre les deux : un groupe reste affiche si l'un de ses projets
  // porte le tag — sinon filtrer ferait disparaitre l'entite entiere alors
  // qu'elle contient bien ce qu'on cherche.
  var urlParams = new URLSearchParams(window.location.search);
  var tagActif = urlParams.get('tag') || null;
  var catActif = urlParams.get('cat') || '';

  // La page porte deux filtres independants : la categorie (perso/academique,
  // le stage compte comme academique) et le tag/preset. Le stage n'est plus
  // une sous-section a part : c'est un groupe parmi d'autres.
  function projetDansLaPage(scope, p){
    if (!scope) return true;
    if (scope === 'academique') return p.ctx === 'academique' || p.ctx === 'stage';
    return p.ctx === scope;
  }

  // garde l'etat dans l'adresse (projets.html?tag=web&cat=perso) : un preset
  // se partage par lien, et un rechargement ne le perd pas
  function majURL(){
    try {
      var q = new URLSearchParams();
      if (tagActif) q.set('tag', tagActif);
      if (catActif) q.set('cat', catActif);
      var qs = q.toString();
      history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
    } catch (e) {}
  }

  var featuredOrder = ['union-oasis-forest-site-web', 'chloe-ly-videos', 'manif-video'];
  var featuredCarouselOptions = { speed:22, resumeDelay:800 };

  function featuredCardsHTML(site, shown, returnTo){
    var cards = [];
    groupsOf(site).forEach(function(group){
      if (!group.featured || (!window.__EDIT_MODE__ && !groupVisible(site, group.id))) return;
      var list = groupProjects(site, shown, group.id);
      if (list.length || window.__EDIT_MODE__) cards.push({ id:group.id, group:group, list:list });
    });
    shown.forEach(function(project){
      if (project.featured) cards.push({ id:project.id, project:project });
    });
    function order(card){
      var index = featuredOrder.indexOf(card.id);
      return index === -1 ? featuredOrder.length : index;
    }
    return cards.sort(function(a, b){ return order(a) - order(b); }).map(function(card, index){
      return card.group ? groupCardHTML(card.group, card.list, index, returnTo) : cardHTML(card.project, index, returnTo);
    }).join('');
  }

  function renderCatalogueSelection(site, projects){
    var grid = document.getElementById('catalogue-selection-grid');
    if (!grid || window.__EDIT_MODE__) return;
    var shown = projects.filter(function(p){ return enAccueil(p) && groupVisible(site, p.group); });
    var selection = featuredCardsHTML(site, shown, 'projets.html#catalogue-selection-title');
    grid.innerHTML = selection;
    grid.parentElement.hidden = !selection;
    if (selection) wireFeaturedCarousel(grid, featuredCarouselOptions);
  }

  function renderProjectsPage(site, projects){
    document.querySelectorAll('[data-projects-page]').forEach(function(host){
      var scope = host.getAttribute('data-projects-page') || catActif;
      var filters = new URLSearchParams();
      if (tagActif) filters.set('tag', tagActif);
      if (scope) filters.set('cat', scope);
      var filterQuery = filters.toString();
      var returnTo = 'projets.html' + (filterQuery ? '?' + filterQuery : '') + '#tous-les-projets';
      var base = (window.__EDIT_MODE__ ? projects : projects.filter(function(p){ return !p.hidden; }))
        .filter(function(p){ return projetDansLaPage(scope, p); });

      // un groupe masque disparait du site public avec ses projets — en
      // edition il reste visible (dimme) pour pouvoir le demasquer
      if (!window.__EDIT_MODE__) base = base.filter(function(p){ return groupVisible(site, p.group); });

      renderTagFilters(site, base);
      var formatSection = document.getElementById('formats-verticaux');
      if (formatSection){
        formatSection.hidden = tagActif !== 'social' || !!scope || !!window.__EDIT_MODE__;
        if (!formatSection.hidden) initFormatCarousel(formatSection);
      }

      // Vue par tag : a plat, tous les projets concernes — ceux d'un groupe
      // comme les secondaires. C'est ici que les secondaires se retrouvent.
      if (tagActif){
        var plat = base.filter(function(p){ return porteLeTagOuMedium(p, tagActif); });
        host.innerHTML = plat.length
          ? '<div class="grid">' + plat.map(function(p, i){ return cardHTML(p, i, returnTo); }).join('') + '</div>'
          : '<p class="empty-state">Aucun projet pour ce filtre.</p>';
        return;
      }

      // Catalogue : les groupes d'abord, puis les projets qui n'appartiennent
      // a aucune entite. Un projet range dans un groupe n'apparait pas deux fois,
      // et les secondaires restent a l'ecart.
      var shown = window.__EDIT_MODE__ ? base : base.filter(function(p){ return !p.secondary; });
      var pris = {};
      var cartes = [];
      groupsOf(site).forEach(function(g){
        var tous = groupProjects(site, shown, g.id);
        // toujours retires des "libres", caches ou non
        tous.forEach(function(p){ pris[p.id] = true; });
        if (g.parent || (!window.__EDIT_MODE__ && !groupVisible(site, g.id))) return;
        if (!tous.length){
          // des membres existent, juste pas dans ce filtre : le groupe n'a rien
          // a faire ici
          var existeAilleurs = groupProjects(site, projects, g.id).some(function(p){ return !p.hidden; });
          if (existeAilleurs) return;
          // sinon, groupe vraiment vide : reste visible dans l'editeur
          if (!window.__EDIT_MODE__) return;
        }
        cartes.push({ g: g, list: tous });
      });
      var libres = shown.filter(function(p){ return !p.group && !pris[p.id]; });

      if (!window.__EDIT_MODE__ && !scope && host.id === 'catalogue-results'){
        cartes = cartes.filter(function(c){ return !c.g.featured; });
        libres = libres.filter(function(p){ return !p.featured; });
      }

      host.innerHTML = '<div class="grid">' +
        cartes.map(function(c, i){ return groupCardHTML(c.g, c.list, i, returnTo); }).join('') +
        libres.map(function(p, i){ return cardHTML(p, cartes.length + i, returnTo); }).join('') +
      '</div>';
    });
    revealCards();
  }

  var filtresOuverts = false;

  function refreshCatalogue(site){
    filtresOuverts = false;
    majURL();
    renderProjectsPage(site, window.__ALL_PROJECTS__ || []);
  }

  function applyCatalogueTag(site, tag){
    tagActif = tag;
    if (tag) catActif = '';
    refreshCatalogue(site);
  }

  function sansAccent(t){
    return String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  function renderTagFilters(site, base){
    var host = document.getElementById('js-tag-filters');
    if (!host) return;

    // presets : un par medium present, avec le nombre de projets concernes
    var presets = presetOrder.map(function(k){
      return { key: k, n: base.filter(function(p){ return porteLeTagOuMedium(p, k); }).length };
    }).filter(function(x){ return x.n > 0; });

    // tags fins : tout ce qui n'est pas deja un preset (« Vidéo », « Audio »...
    // doublonneraient avec les pastilles du dessus)
    var dejaPreset = {};
    presetOrder.forEach(function(k){ dejaPreset[sansAccent(presetLabel[k])] = true; });
    Object.keys(mediumLabel).forEach(function(k){ dejaPreset[sansAccent(mediumLabel[k])] = true; });
    var vus = {}, fins = [];
    base.forEach(function(p){
      (p.tags || []).forEach(function(t){
        if (dejaPreset[sansAccent(t)]) return;
        if (!vus[t]){ vus[t] = 0; fins.push(t); }
        vus[t]++;
      });
    });
    fins.sort(function(a, b){ return vus[b] - vus[a] || a.localeCompare(b); });

    function attr(v){ return String(v).replace(/"/g, '&quot;'); }
    function pastille(dataAttr, val, label, n, on){
      return '<button type="button" class="tag-filter' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" ' + dataAttr + '="' + attr(val) + '">' + label +
        (n != null ? '<span class="tag-count">' + n + '</span>' : '') + '</button>';
    }

    // Raccourcis choisis, avec leurs compteurs dans la catégorie affichée.
    var raccourcis = ['web', 'Montage', 'Tournage', 'graphisme'];
    var visibles = raccourcis.map(function(key){
      return presets.find(function(x){ return x.key === key; }) || { key: key, n: vus[key] || 0 };
    }).filter(function(x){ return x.n > 0; });
    var reste = presets.filter(function(x){ return raccourcis.indexOf(x.key) === -1; });
    fins = fins.filter(function(t){ return raccourcis.indexOf(t) === -1; });
    var choisiCache = tagActif && !visibles.some(function(x){ return x.key === tagActif; });

    // Perso / Académique, puis les raccourcis de compétence. Recliquer sur un choix
    // l’enlève. Un tag cherche dans tout le portfolio (sans catégorie).
    var cats = [['perso', 'Perso'], ['academique', 'Académique']];
    var nbMenu = reste.length + fins.length;
    var currentFilter = document.getElementById('js-current-project-filter');
    if (currentFilter){
      var category = cats.find(function(c){ return c[0] === catActif; });
      var label = tagActif ? (presetLabel[tagActif] || tagActif) : (category ? category[1] : '');
      currentFilter.textContent = label ? ' · ' + label : '';
    }

    function itemMenu(val, label, n, on){
      return '<button type="button" class="filter-menu-item' + (on ? ' is-on' : '') + '" data-tag="' + attr(val) + '">' +
        '<span>' + label + '</span><span class="tag-count">' + n + '</span></button>';
    }

    host.className = 'filter-zone';
    host.innerHTML =
      '<div class="filter-row filter-cats" role="group" aria-label="Contexte">' +
        cats.map(function(c){ return pastille('data-cat', c[0], c[1], null, catActif === c[0]); }).join('') +
      '</div>' +
      '<div class="filter-row filter-presets" role="group" aria-label="Compétences">' +
        visibles.map(function(x){ return pastille('data-tag', x.key, presetLabel[x.key] || x.key, x.n, tagActif === x.key); }).join('') +
        (nbMenu
          ? '<button type="button" class="filter-toggle filter-more' + (choisiCache ? ' is-active' : '') + '" aria-label="Plus de filtres" aria-expanded="' + filtresOuverts + '" aria-controls="js-more-project-filters" title="Plus de filtres">+' +
              (choisiCache ? '<span class="filter-chosen">' + (presetLabel[tagActif] || tagActif) + '</span>' : '') +
            '</button>'
          : '') +
      '</div>' +
      (nbMenu
        ? '<div class="filter-menu-row' + (filtresOuverts ? '' : ' is-closed') + '" id="js-more-project-filters">' +
            '<div class="filter-menu">' +
              reste.map(function(x){ return itemMenu(x.key, presetLabel[x.key], x.n, tagActif === x.key); }).join('') +
              (reste.length && fins.length ? '<div class="filter-menu-sep"></div>' : '') +
              fins.map(function(t){ return itemMenu(t, t, vus[t], tagActif === t); }).join('') +
            '</div>' +
          '</div>'
        : '');

    var toggle = host.querySelector('.filter-toggle');
    var menu = host.querySelector('.filter-menu-row');
    if (toggle) toggle.addEventListener('click', function(e){
      e.stopPropagation();
      filtresOuverts = !filtresOuverts;
      menu.classList.toggle('is-closed', !filtresOuverts);
      toggle.setAttribute('aria-expanded', filtresOuverts);
    });
    // le menu se referme au clic ailleurs ou sur Echap
    if (!window.__filtreMenuHook){
      window.__filtreMenuHook = true;
      var fermer = function(){
        filtresOuverts = false;
        var m = document.getElementById('js-more-project-filters');
        var trigger = document.querySelector('.filter-more');
        if (m) m.classList.add('is-closed');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      };
      document.addEventListener('click', function(e){
        if (!e.target.closest || !e.target.closest('.filter-menu-row, .filter-toggle')) fermer();
      });
      document.addEventListener('keydown', function(e){ if (e.key === 'Escape') fermer(); });
    }

    host.querySelectorAll('[data-cat]').forEach(function(b){
      b.addEventListener('click', function(){
        var c = b.getAttribute('data-cat') || '';
        catActif = (c && c !== catActif) ? c : '';
        if (catActif) tagActif = null;   // categorie ou tag, pas les deux
        refreshCatalogue(site);
      });
    });
    host.querySelectorAll('[data-tag]').forEach(function(b){
      b.addEventListener('click', function(){
        var t = b.getAttribute('data-tag');
        applyCatalogueTag(site, t && t !== tagActif ? t : null);
      });
    });
  }

  function renderGroupDetail(site, projects){
    var container = document.getElementById('js-group-detail');
    if (!container) return;
    var id = window.__GROUP_ID__ ||
      new URLSearchParams(window.location.search).get('id');
    var g = groupsOf(site).filter(function(x){ return x.id === id; })[0];
    if (!g || (!window.__EDIT_MODE__ && !groupVisible(site, g.id))){
      if (!g && redirectLegacyEchoNexus(id, site, projects)) return;
      container.innerHTML = '<div class="wrap" style="padding:60px 0;text-align:center;color:var(--text-dim);">Groupe introuvable.</div>';
      return;
    }
    document.title = g.title;
    var shown = window.__EDIT_MODE__ ? projects : projects.filter(function(p){ return enAccueil(p) && groupVisible(site, p.group); });
    var list = shown.filter(function(p){ return p.group === g.id; });
    var children = groupsOf(site).filter(function(child){
      return child.parent === g.id && (window.__EDIT_MODE__ ||
        (groupVisible(site, child.id) && groupProjects(site, shown, child.id).length));
    });
    var parent = groupsOf(site).filter(function(x){ return x.id === g.parent; })[0];
    var origin = contextualBack(site);
    var back = origin || (parent ? {href:detailHref('groupe.html', parent.id), label:'Retour — ' + parent.title}
      : {href:'projets.html', label:'Tous les projets'});
    var returnTo = detailHref('groupe.html', g.id, origin && origin.href);
    container.innerHTML =
      '<div class="wrap">' +
        '<a class="pill-btn back-link" href="' + back.href + '">' + UI_ICON.arrowLeft + ' ' + back.label + '</a>' +
        '<div class="section-head">' +
          '<span class="kicker" data-group-kicker>' + (g.kicker || 'Groupe') + '</span>' +
          '<h1 data-group-title>' + titleWithAccent(g.title) + '</h1>' +
          '<p data-group-desc>' + (g.pageDesc || g.desc || '') + '</p>' +
          groupTagsHTML(groupProjects(site, shown, g.id), true) +
          ownerSocialHTML(g) +
        '</div>' +
        '<div class="grid">' + children.map(function(child, i){ return groupCardHTML(child, groupProjects(site, shown, child.id), i, returnTo); }).join('') + list.map(function(p, i){ return cardHTML(p, children.length + i, returnTo); }).join('') + '</div>' +
        (g.longDesc || window.__EDIT_MODE__ ? '<div class="detail-body group-long-desc"><p class="detail-desc detail-long" data-group-long-desc>' + (g.longDesc || '') + '</p></div>' : '') +
      '</div>';
  }

  // La molette verticale défile toujours la page, même au-dessus d'une rangée.
  document.querySelectorAll('.featured-grid, .catalogue-selection-grid, .catalogue-theme-track, .format-track, .creator-tool-grid').forEach(function(track){
    track.addEventListener('wheel', function(event){
      var mode = event.deltaMode;
      if (!event.cancelable || event.ctrlKey || event.shiftKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      var unit = mode === 1 ? 16 : mode === 2 ? window.innerHeight : 1;
      event.preventDefault();
      window.scrollBy({ top:event.deltaY * unit, behavior:'instant' });
    }, { passive:false });
  });

  function watchCarouselTouch(track, onStart, onRelease){
    var touches = new Set(), resumeAfter = 0;
    var touchResumeDelay = 650;
    function remaining(){
      return touches.size ? Infinity : Math.max(0, resumeAfter - performance.now());
    }
    track.addEventListener('touchstart', function(e){
      var firstTouch = touches.size === 0;
      Array.from(e.changedTouches).forEach(function(touch){ touches.add(touch.identifier); });
      if (firstTouch && onStart) onStart();
    }, { passive:true });
    function finishTouch(e){
      Array.from(e.changedTouches).forEach(function(touch){ touches.delete(touch.identifier); });
      if (touches.size) return;
      resumeAfter = performance.now() + touchResumeDelay;
      if (onRelease) onRelease();
    }
    track.addEventListener('touchend', finishTouch, { passive:true });
    track.addEventListener('touchcancel', finishTouch, { passive:true });
    track.addEventListener('scroll', function(){
      // L'inertie native prolonge la pause jusqu'au dernier mouvement.
      if (remaining()) resumeAfter = performance.now() + touchResumeDelay;
    }, { passive:true });
    return remaining;
  }

  function wireFeaturedCarousel(grid, { loopWhenCardsFit = false, speed = 40, resumeDelay = 4000 } = {}){
    if (!grid.id) grid.id = 'featured-carousel';
    if (!grid.hasAttribute('aria-label')) grid.setAttribute('aria-label', 'Projets mis en avant');
    grid.setAttribute('tabindex', '0');
    // Le carrousel doit rester visible même après un défilement rapide.
    grid.querySelectorAll('.card').forEach(function(card){ card.classList.add('in'); });
    if (window.__EDIT_MODE__) return;
    var originals = Array.prototype.slice.call(grid.children);
    if (originals.length < 2) return;
    function copy(item){
      var clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      if (clone.matches('a, button, input, [tabindex]')) clone.setAttribute('tabindex', '-1');
      clone.querySelectorAll('a, button, input, [tabindex]').forEach(function(el){ el.setAttribute('tabindex', '-1'); });
      return clone;
    }
    var before = [], after = [], cycle = 0;
    var first = originals[0], last = originals[originals.length - 1];
    function cycleWidth(){ return first.offsetLeft - before[0].offsetLeft; }
    var hoverQuery = window.matchMedia('(hover: hover)');
    var startX = 0, startScroll = 0, active = false, moved = false;
    var autoPos = 0, previous = 0, resumeAfter = 0;
    var touchPauseRemaining = watchCarouselTouch(grid, function(){ moved = false; });
    var autoPaused = false;
    function normalize(){
      if (!cycle) return;
      var width = cycleWidth();
      if (!width) return;
      cycle = width;
      // Un grand geste tactile peut franchir plusieurs cycles avant le prochain
      // événement scroll. Recaler d'un seul cycle laisse alors le carrousel hors
      // de sa zone clonée, où les cartes semblent disparaître.
      var current = grid.scrollLeft;
      var offset = ((current - width * 0.5) % width + width) % width;
      var normalized = width * 0.5 + offset;
      var delta = normalized - current;
      if (Math.abs(delta) > 0.5){
        grid.scrollLeft = normalized;
        startScroll += delta;
        autoPos += delta;
      }
    }
    function suspendAuto(){ resumeAfter = performance.now() + resumeDelay; }
    var pauseButton = document.querySelector('[aria-controls="' + grid.id + '"][data-carousel-pause]');
    if (pauseButton){
      pauseButton.addEventListener('click', function(){
        autoPaused = !autoPaused;
        pauseButton.setAttribute('aria-pressed', String(autoPaused));
      });
    }
    grid.addEventListener('scroll', function(){
      if (!touchPauseRemaining()) normalize();
    }, { passive:true });
    grid.addEventListener('pointerdown', function(e){
      if (!cycle || e.pointerType !== 'mouse' || e.button !== 0) return;
      suspendAuto();
      active = true; moved = false; startX = e.clientX; startScroll = grid.scrollLeft;
    });
    grid.addEventListener('pointermove', function(e){
      if (!active) return;
      if (Math.abs(e.clientX - startX) > 5){
        moved = true; grid.classList.add('is-dragging');
        grid.scrollLeft = startScroll - (e.clientX - startX);
        normalize(); e.preventDefault();
      }
    });
    function finishMouse(e){
      if (e.pointerType !== 'mouse' || !active) return;
      active = false;
      grid.classList.remove('is-dragging');
      suspendAuto();
    }
    window.addEventListener('pointerup', finishMouse);
    window.addEventListener('pointercancel', finishMouse);
    grid.addEventListener('wheel', suspendAuto, { passive:true });
    grid.addEventListener('keydown', suspendAuto);
    grid.addEventListener('dragstart', function(e){ e.preventDefault(); });
    grid.addEventListener('click', function(e){
      if (moved){ e.preventDefault(); e.stopPropagation(); moved = false; }
    }, true);
    function animate(time){
      if (!grid.isConnected) return;
      var rect = grid.getBoundingClientRect();
      if (!cycle || !rect.width){
        previous = time;
        requestAnimationFrame(animate);
        return;
      }
      var hasFocus = grid.matches(':focus-visible') || !!grid.querySelector(':focus-visible');
      var paused = autoPaused || reduceMotionQuery.matches || document.hidden || active || touchPauseRemaining() ||
        (hoverQuery.matches && grid.matches(':hover')) || hasFocus || time < resumeAfter ||
        rect.bottom < 0 || rect.top > window.innerHeight;
      if (paused){ autoPos = grid.scrollLeft; }
      else {
        autoPos += Math.min(time - (previous || time), 50) * speed / 1000;
        grid.scrollLeft = autoPos; normalize();
      }
      previous = time;
      requestAnimationFrame(animate);
    }
    function syncLoop(){
      if (!grid.clientWidth) return;
      var padding = getComputedStyle(grid);
      var contentWidth = last.offsetLeft - first.offsetLeft + last.offsetWidth +
        parseFloat(padding.paddingLeft) + parseFloat(padding.paddingRight);
      var shouldLoop = loopWhenCardsFit || contentWidth > grid.clientWidth + 1;
      if (shouldLoop && !cycle){
        before = originals.map(copy);
        after = (loopWhenCardsFit ? originals.concat(originals) : originals).map(copy);
        grid.prepend.apply(grid, before);
        grid.append.apply(grid, after);
        grid.classList.add('is-looping');
        cycle = cycleWidth();
        grid.scrollLeft = autoPos = cycle;
      } else if (!shouldLoop && cycle){
        cycle = 0;
        before.concat(after).forEach(function(clone){ clone.remove(); });
        before = []; after = [];
        grid.classList.remove('is-looping', 'is-dragging');
        active = moved = false;
        grid.scrollLeft = autoPos = 0;
      } else if (cycle){
        var width = cycleWidth();
        if (width && width !== cycle){
          grid.scrollLeft = autoPos = grid.scrollLeft * width / cycle;
          cycle = width;
        }
      }
      if (pauseButton) pauseButton.hidden = !cycle;
    }
    syncLoop();
    new ResizeObserver(syncLoop).observe(grid);
    requestAnimationFrame(animate);
  }

  function initCatalogueThemes(track, site){
    var pages = track.nextElementSibling;
    var buttons = Array.from(pages.querySelectorAll('button'));
    var slides = Array.from(track.children);
    if (!slides.length) return;
    slides[0].classList.add('is-current');
    if (slides.length === 1) return;
    function copy(slide){
      var clone = slide.cloneNode(true);
      clone.removeAttribute('id');
      clone.classList.remove('is-current');
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('a').forEach(function(link){ link.tabIndex = -1; });
      return clone;
    }
    var copies = Math.min(2, slides.length);
    track.prepend.apply(track, slides.slice(-copies).map(copy));
    track.append.apply(track, slides.slice(0, copies).map(copy));
    var cards = Array.from(track.children);
    var current = copies, resetTimer;
    var pointer = null, startX = 0, startLeft = 0, dragging = false, suppressClick = false;
    var carousel = track.parentElement, autoplayTimer, smoothTarget = null;
    var touchPauseRemaining = watchCarouselTouch(track, function(){
      clearTimeout(resetTimer);
      var left = track.scrollLeft;
      if (smoothTarget !== null && Math.abs(left - smoothTarget) > 1){
        // Suspendre le snap pour arrêter la transition en cours sans viser une carte.
        track.style.scrollSnapType = 'none';
        track.scrollTo({ left:left, behavior:'instant' });
      }
      smoothTarget = null;
      queueAutoplay();
    }, function(){
      scheduleThemeCenter();
      queueAutoplay();
    });
    function offset(card){
      return card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
    }
    function moveTo(index, smooth){
      var left = offset(cards[index]);
      var animated = smooth && !reduceMotionQuery.matches;
      smoothTarget = animated ? left : null;
      track.scrollTo({ left:left, behavior:animated ? 'smooth' : 'instant' });
    }
    function pageOf(index){
      return (index + slides.length - copies) % slides.length;
    }
    function stepBy(step){
      var target = current + step;
      if (target < 0 || target >= cards.length){
        var centered = pageOf(current) + copies;
        moveTo(centered, false);
        target = centered + step;
      }
      moveTo(target, true);
    }
    function queueAutoplay(){
      clearTimeout(autoplayTimer);
      autoplayTimer = setTimeout(function(){
        if (!track.isConnected) return;
        var rect = track.getBoundingClientRect();
        var first = slides[0], last = slides[slides.length - 1];
        var overflowing = last.offsetLeft - first.offsetLeft + last.offsetWidth > track.clientWidth + 1;
        if (overflowing && rect.height && rect.top < window.innerHeight && rect.bottom > 0 &&
            !document.hidden && !reduceMotionQuery.matches && !touchPauseRemaining() && pointer === null &&
            !(hoverCapable && carousel.matches(':hover')) && !carousel.querySelector(':focus-visible')){
          stepBy(1);
        }
        queueAutoplay();
      }, 4200);
    }
    buttons.forEach(function(button){
      button.addEventListener('click', function(){ stepBy(Number(button.dataset.slideStep)); });
    });
    function nearestAt(left){
      return cards.reduce(function(best, card, index){
        return Math.abs(left - offset(card)) < Math.abs(left - offset(cards[best])) ? index : best;
      }, current);
    }
    function scheduleThemeCenter(){
      clearTimeout(resetTimer);
      var touchDelay = touchPauseRemaining();
      var snapSuspended = track.style.scrollSnapType === 'none';
      var onClone = current < copies || current >= copies + slides.length;
      if (!dragging && Number.isFinite(touchDelay) && (snapSuspended || onClone)){
        resetTimer = setTimeout(function(){
          if (snapSuspended) track.style.removeProperty('scroll-snap-type');
          moveTo(pageOf(current) + copies, snapSuspended && !onClone);
        }, Math.max(110, Math.ceil(touchDelay)));
      }
    }
    track.addEventListener('scroll', function(){
      var nearest = nearestAt(track.scrollLeft);
      if (nearest !== current){
        cards[current].classList.remove('is-current');
        current = nearest;
        cards[current].classList.add('is-current');
      }
      scheduleThemeCenter();
      queueAutoplay();
    }, { passive:true });
    track.addEventListener('pointerdown', function(e){
      suppressClick = false;
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      pointer = e.pointerId;
      startX = e.clientX;
      startLeft = track.scrollLeft;
    });
    track.addEventListener('pointermove', function(e){
      if (pointer !== e.pointerId) return;
      var distance = e.clientX - startX;
      if (!dragging){
        if (Math.abs(distance) < 6) return;
        dragging = suppressClick = true;
        clearTimeout(resetTimer);
        track.classList.add('is-dragging');
        track.setPointerCapture(e.pointerId);
      }
      track.scrollLeft = startLeft - distance;
      e.preventDefault();
    });
    function finishDrag(e){
      if (pointer !== e.pointerId) return;
      pointer = null;
      if (!dragging) return;
      var nearest = nearestAt(track.scrollLeft);
      dragging = false;
      track.classList.remove('is-dragging');
      moveTo(nearest, true);
      scheduleThemeCenter();
    }
    track.addEventListener('pointerup', finishDrag);
    track.addEventListener('pointercancel', finishDrag);
    track.addEventListener('pointerleave', function(){ if (!dragging) pointer = null; });
    track.addEventListener('dragstart', function(e){ e.preventDefault(); });
    track.addEventListener('click', function(e){
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);
    track.addEventListener('keydown', function(e){
      if (e.target !== track || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      var step = e.key === 'ArrowRight' ? 1 : -1;
      stepBy(step);
    });
    track.addEventListener('click', function(e){
      var link = e.target.closest('[data-theme-filter]');
      if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      var card = link.closest('.landing-story');
      var index = cards.indexOf(card);
      if (index !== -1 && Math.abs(offset(card) - track.scrollLeft) > 2){
        moveTo(index, true);
        return;
      }
      var tag = link.dataset.themeFilter;
      applyCatalogueTag(site, tag === tagActif ? null : tag);
      document.getElementById('tous-les-projets').scrollIntoView();
    });
    moveTo(current, false);
    pages.hidden = false;
    new ResizeObserver(function(){
      if (!touchPauseRemaining()) moveTo(current, false);
      queueAutoplay();
    }).observe(track);
    queueAutoplay();
  }

  function renderCreatorTools(site, projects){
    var toolsInDev = ['ngc-soft', 'ngc-hub', 'nocturnz-review'];
    document.querySelectorAll('[data-creator-tools]').forEach(function(grid){
      var groupId = grid.dataset.creatorTools;
      var group = groupsOf(site).find(function(g){ return g.id === groupId; });
      if (!group || !groupVisible(site, groupId)) return;
      var tools = projects.filter(function(project){
        return project.group === groupId && (!project.hidden || project.id === 'nocturnz-edit');
      });
      if (!tools.length) return;
      tools.forEach(function(project){
        var card = document.createElement(project.hidden ? 'article' : 'a');
        card.className = 'card creator-project in';
        if (!project.hidden) card.href = detailHref('projet.html', project.id, 'index.html#outils');
        var thumb = document.createElement('div');
        var image = thumbSrc(project);
        thumb.className = 'thumb' + (image ? ' has-img' : '') + (isWebFrame(project, image) ? ' web-frame' : '');
        if (image){
          var photo = document.createElement('img');
          photo.className = 'thumb-img';
          photo.src = image;
          photo.alt = '';
          photo.loading = 'lazy';
          thumb.appendChild(photo);
        } else {
          var label = document.createElement('span');
          label.className = 'thumb-title';
          label.setAttribute('aria-hidden', 'true');
          label.textContent = project.title;
          thumb.appendChild(label);
        }
        var body = document.createElement('div');
        body.className = 'card-body';
        var title = document.createElement('h3');
        title.textContent = project.title;
        var description = document.createElement('p');
        description.className = 'tool-description';
        description.textContent = project.desc || '';
        body.append(title, description);
        if (project.hidden || toolsInDev.includes(project.id)){
          var status = document.createElement('span');
          status.className = 'tool-status';
          status.textContent = 'En développement';
          body.appendChild(status);
        }
        card.append(thumb, body);
        grid.appendChild(card);
      });
      wireFeaturedCarousel(grid, { loopWhenCardsFit:true, speed:22, resumeDelay:650 });
    });
  }
  function initFormatCarousel(section){
    var formatCarousel = section.querySelector('#format-carousel');
    if (!formatCarousel || formatCarousel.hasAttribute('tabindex')) return;
    wireFeaturedCarousel(formatCarousel);
  }

  function renderGrids(site, projects){
    var shown = window.__EDIT_MODE__ ? projects : projects.filter(function(p){ return enAccueil(p) && groupVisible(site, p.group); });
    document.querySelectorAll('.grid[data-group]').forEach(function(grid){
      var group = grid.dataset.group;
      if (group === 'featured'){
        grid.innerHTML = featuredCardsHTML(site, shown, 'index.html#js-featured-title');
        wireFeaturedCarousel(grid, featuredCarouselOptions);
        return;
      }
      var list = shown.filter(function(p){ return p.ctx === group; });
      grid.innerHTML = list.map(function(p, i){ return cardHTML(p, i); }).join('');
    });

    revealCards();
  }

  function revealCards(){
    var cards = document.querySelectorAll('.card:not(.in)');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          if (!e.isIntersecting) return;
          e.target.classList.add('in');
          io.unobserve(e.target);
        });
      }, { threshold: 0.12 });
      cards.forEach(function(card){ io.observe(card); });
    } else {
      cards.forEach(function(card){ card.classList.add('in'); });
    }
  }

  // ---- nav-cards: stay visible from the start, but sway gently with scroll —
  // each card moves at a slightly different rate/direction for a subtle
  // parallax "alive" feel while the page scrolls. (static markup, no data) ----
  var navCards = document.querySelectorAll('.nav-card');
  if (navCards.length && !reduceMotionQuery.matches) {
    var navSpeeds = [0.035, -0.035];
    var ticking = false;
    var updateNavParallax = function(){
      var y = window.scrollY;
      navCards.forEach(function(c, i){
        var speed = navSpeeds[i % navSpeeds.length];
        var offset = Math.max(-10, Math.min(10, y * speed));
        c.style.setProperty('--py', offset.toFixed(1) + 'px');
      });
      ticking = false;
    };
    window.addEventListener('scroll', function(){
      if (!ticking) { requestAnimationFrame(updateNavParallax); ticking = true; }
    }, { passive: true });
    updateNavParallax();
  }

  // ---- scramble-to-decrypt hover (Schoolbell handwriting -> readable) ----
  var SCRAMBLE_CHARS = '!<>-_\\/[]{}—=+*^?#$%&@';

  function TextScramble(el){
    this.el = el;
    this.frame = 0;
    this.timer = null;
    this.queue = [];
    this.resolve = null;
    this.update = this.update.bind(this);
  }
  // toReadable=true plays the decrypt wave (cursive -> readable), false plays
  // the re-encrypt wave (readable -> cursive) — same mechanics, opposite goal,
  // so the two directions actually look like mirrored animations instead of
  // an identical scramble that just snaps the font at the very end.
  TextScramble.prototype.setText = function(newText, toReadable){
    var oldChars = Array.from(this.el.textContent);
    var newChars = Array.from(newText);
    var length = Math.max(oldChars.length, newChars.length);
    var self = this;
    var promise = new Promise(function(res){ self.resolve = res; });
    this.toReadable = toReadable;
    this.queue = [];
    // scale the stagger to the text length so the whole wave — regardless
    // of how long the string is — lands at a comfortable middle pace
    // (33ms ticks; worst-case ~24 frames ≈ 800ms including jitter).
    var perCharDelay = 16 / Math.max(1, length);
    for (var i = 0; i < length; i++){
      var from = oldChars[i] || '';
      var to = newChars[i] || '';
      var start = i * perCharDelay + Math.random() * 2;
      var end = start + 3 + Math.random() * 3;
      this.queue.push({ from: from, to: to, start: start, end: end, char: '' });
    }
    clearInterval(this.timer);
    this.frame = 0;
    this.timer = setInterval(this.update, 33);
    this.update();
    return promise;
  };
  function wrapReadable(ch){
    return '<span class="plain-readable">' + ch + '</span>';
  }
  // a line break is structural, not a visible character — it always renders
  // as <br> and is never scrambled, so hard breaks (e.g. before "Autodidacte")
  // survive the decrypt/re-encrypt animation instead of collapsing flat.
  TextScramble.prototype.update = function(){
    var output = '';
    var complete = 0;
    var toReadable = this.toReadable;
    for (var i = 0; i < this.queue.length; i++){
      var q = this.queue[i];
      if (q.to === '\n'){
        output += '<br>';
        complete++;
        continue;
      }
      if (this.frame >= q.end){
        complete++;
        // settled: the "readable" side of this transition needs an explicit
        // font (the container's own font-family is always the cursive one).
        output += toReadable ? wrapReadable(q.to) : (q.to || ' ');
      } else if (this.frame >= q.start){
        if (!q.char || Math.random() < 0.45){
          q.char = (q.to === ' ' || q.to === '') ? ' ' : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
        output += '<span class="dud">' + q.char + '</span>';
      } else {
        // not reached yet: still showing the *previous* state, which is
        // readable when we're mid re-encrypt, cursive when mid-decrypt.
        output += toReadable ? (q.from || ' ') : wrapReadable(q.from || ' ');
      }
    }
    this.el.innerHTML = output;
    if (complete === this.queue.length){
      clearInterval(this.timer);
      if (this.resolve){ this.resolve(); this.resolve = null; }
      return;
    }
    this.frame++;
  };

  function readWithBreaks(el){
    var out = '';
    el.childNodes.forEach(function(node){
      if (node.nodeType === 3) out += node.data;
      else if (node.nodeName === 'BR') out += '\n';
    });
    // collapse any run of whitespace that contains a newline (incl. the
    // source-formatting indentation around a real <br>) down to one \n,
    // then collapse any remaining horizontal whitespace to a single space.
    return out.replace(/[ \t]*\n[ \t\n]*/g, '\n').replace(/[ \t]+/g, ' ').trim();
  }
  function renderPlain(el, text){
    el.innerHTML = text.split('\n').join('<br>');
  }

  // phones/tablets can't hover, so the trigger has to change: play the wave
  // as each paragraph scrolls into view instead of waiting for a pointer
  // that will never come, and re-encrypt it on the way out so it can replay
  // next time the reader scrolls back up to it.
  var hoverCapable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Infobulle : sur un appareil a survol, la description d'une carte n'est plus
  // dans la grille ; elle apparait quand on laisse la souris plus d'une seconde
  // dessus. Sur tactile, la description reste affichee. Pas d'infobulle dans
  // l'editeur, ou les descriptions se modifient directement sur la carte.
  if (hoverCapable && !window.__EDIT_MODE__){
    document.documentElement.classList.add('has-card-tip');
    var tip = document.createElement('div');
    tip.className = 'card-tip';
    tip.setAttribute('role', 'tooltip');
    document.body.appendChild(tip);
    var tipTimer = null, previewTimer = null, tipCard = null, tipBody = false, tipX = 0, tipY = 0;
    var DELAI_TIP = 350, DELAI_APERCU = 1000;   // description vite, apercu anime plus tard

    var cacherTip = function(){
      clearTimeout(tipTimer); clearTimeout(previewTimer); tipTimer = null; previewTimer = null; tipCard = null; tipBody = false;
      tip.classList.remove('is-on');
      document.querySelectorAll('.thumb-preview').forEach(function(el){ el.remove(); });
    };
    // apercu anime (gif, webp anime, mp4/webm) : remplace la miniature le temps du survol
    var lancerApercu = function(card){
      var url = card.getAttribute('data-preview');
      var thumb = card.querySelector('.thumb');
      if (!url || !thumb || thumb.querySelector('.thumb-preview')) return;
      var isVideo = /\.(mp4|webm|mov)(\?|$)/i.test(url);
      var el = document.createElement(isVideo ? 'video' : 'img');
      el.className = 'thumb-preview';
      if (isVideo){
        el.muted = true; el.loop = true; el.autoplay = true; el.playsInline = true;
        el.setAttribute('muted', ''); el.setAttribute('playsinline', '');
        el.src = url;
        var pr = el.play(); if (pr && pr.catch) pr.catch(function(){});
      } else {
        el.alt = '';
        el.src = url;
      }
      var base = thumb.querySelector('.thumb-img');
      thumb.insertBefore(el, base ? base.nextSibling : thumb.firstChild);
    };
    var placerTip = function(){
      var w = tip.offsetWidth, h = tip.offsetHeight;
      var x = Math.max(12, Math.min(tipX + 16, window.innerWidth - w - 12));
      var y = (tipY + 22 + h > window.innerHeight - 12) ? Math.max(12, tipY - h - 14) : tipY + 22;
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
    };
    document.addEventListener('mousemove', function(e){
      tipX = e.clientX; tipY = e.clientY;
      if (tip.classList.contains('is-on')) placerTip();
      if (gp && gp.classList.contains('is-on')) placerGp();
    }, { passive: true });
    document.addEventListener('mouseover', function(e){
      var c = e.target.closest ? e.target.closest('.card[data-tip], .card[data-preview]') : null;
      var body = !!(c && e.target.closest('.card-body') && !c.closest('.projects-catalogue'));
      if (c && c.classList.contains('card-group') && !body) c = null;
      if (c === tipCard && body === tipBody) return;
      cacherTip();
      if (!c) return;
      tipCard = c; tipBody = body;
      // un gif/webp commence a se charger des l'entree, pour etre pret a la seconde
      var pv = c.getAttribute('data-preview');
      if (pv && !/\.(mp4|webm|mov)(\?|$)/i.test(pv)) { var pre = new Image(); pre.src = pv; }
      tipTimer = setTimeout(function(){
        if (!body || !c.getAttribute('data-tip')) return;
        // la carte porte deja le titre : l'infobulle ne repete que la description
        tip.innerHTML = '';
        var d = document.createElement('span'); d.textContent = c.getAttribute('data-tip');
        tip.appendChild(d);
        placerTip();
        tip.classList.add('is-on');
      }, DELAI_TIP);
      previewTimer = setTimeout(function(){ lancerApercu(c); }, DELAI_APERCU);
    });
    window.addEventListener('scroll', cacherTip, { passive: true });
    document.addEventListener('click', cacherTip);

    // Apercu du groupe : survol de sa miniature -> miniatures et titres.
    var gp = document.createElement('div');
    gp.className = 'group-preview';
    document.body.appendChild(gp);
    var gpBadge = null;
    var placerGp = function(){
      var w = gp.offsetWidth, h = gp.offsetHeight;
      var x = Math.max(12, Math.min(tipX + 16, window.innerWidth - w - 12));
      var y = tipY + 22 + h > window.innerHeight - 12 ? Math.max(12, tipY - h - 14) : tipY + 22;
      gp.style.left = x + 'px'; gp.style.top = y + 'px';
    };
    var cacherGp = function(){ gpBadge = null; gp.classList.remove('is-on'); };
    document.addEventListener('mouseover', function(e){
      var thumb = e.target.closest ? e.target.closest('.card-group .thumb') : null;
      var b = thumb ? thumb.querySelector('.year[data-members]') : null;
      if (b === gpBadge) return;
      if (!b){ cacherGp(); return; }
      var data;
      try { data = JSON.parse(b.getAttribute('data-members')); } catch (err) { return; }
      gpBadge = b;
      gp.innerHTML = '';
      var compact = data.n > 3;
      gp.classList.toggle('is-grid', compact);
      var head = document.createElement('div');
      head.className = 'gp-head';
      head.textContent = data.n + ' projet' + (data.n > 1 ? 's' : '');
      gp.appendChild(head);
      data.m.forEach(function(m){
        var row = document.createElement('div');
        row.className = 'gp-row';
        var img = document.createElement('span');
        img.className = 'gp-thumb';
        if (m.s) img.style.backgroundImage = 'url("' + m.s.replace(/"/g, '%22') + '")';
        else { img.classList.add('is-placeholder'); img.textContent = '?'; }
        img.setAttribute('aria-label', m.t);
        row.appendChild(img);
        if (!compact){
          var t = document.createElement('span');
          t.textContent = m.t;
          row.appendChild(t);
        }
        gp.appendChild(row);
      });
      if (data.n > data.m.length){
        var more = document.createElement('div');
        more.className = 'gp-more';
        more.textContent = '+ ' + (data.n - data.m.length) + ' autre' + (data.n - data.m.length > 1 ? 's' : '');
        gp.appendChild(more);
      }
      tipX = e.clientX; tipY = e.clientY;
      placerGp();
      gp.classList.add('is-on');
    });
    window.addEventListener('scroll', cacherGp, { passive: true });
  }

  // Soulignement mobile du menu et lueur au voisinage des étoiles.
  function initNavHighlight(){
    document.querySelectorAll('nav.links').forEach(function(nav){
      function show(link){
        if (!link || !nav.contains(link)) return;
        var n = nav.getBoundingClientRect(), r = link.getBoundingClientRect();
        var header = nav.parentElement;
        var bounds = header.getBoundingClientRect();
        var cv = header.querySelector('.pill-btn');
        var cvRect = cv ? cv.getBoundingClientRect() : null;
        var gap = parseFloat(getComputedStyle(nav).columnGap) || 0;
        var height = Math.min(cvRect ? cvRect.height : 36, bounds.height - 8);
        var inset = (bounds.height - height) / 2;
        var minLeft = Math.max(bounds.left + inset, n.left - gap / 2);
        var maxRight = cvRect ? cvRect.left - Math.min(8, Math.max(2, gap / 2)) : bounds.right - inset;
        var width = Math.min(Math.max(cvRect ? cvRect.width : 0, r.width + gap), maxRight - minLeft);
        var left = Math.max(minLeft, Math.min(r.left + (r.width - width) / 2, maxRight - width));
        nav.style.setProperty('--nav-highlight-x', (left - n.left) + 'px');
        nav.style.setProperty('--nav-highlight-width', width + 'px');
        nav.style.setProperty('--nav-highlight-height', height + 'px');
        nav.classList.add('has-highlight');
      }
      nav.addEventListener('pointerover', function(e){ var a = e.target.closest('a'); if (a) show(a); });
      nav.addEventListener('pointerleave', function(){ var a = nav.querySelector('a:focus-visible'); if (a) show(a); else nav.classList.remove('has-highlight'); });
      nav.addEventListener('focusin', function(e){ show(e.target.closest('a')); });
      nav.addEventListener('focusout', function(e){ if (!nav.contains(e.relatedTarget)) nav.classList.remove('has-highlight'); });
    });
  }
  function initSkillStars(){
    if (!hoverCapable || reduceMotionQuery.matches || window.__EDIT_MODE__) return;
    var host = document.getElementById('js-skills');
    if (!host) return;
    var stars = host.querySelectorAll('.skill-chip, .star-dot');
    function clear(){ stars.forEach(function(star){ star.classList.remove('is-near'); }); }
    host.addEventListener('pointermove', function(e){
      stars.forEach(function(star){
        if (!star.getClientRects().length) return;
        var r = star.getBoundingClientRect(), isLabel = star.classList.contains('skill-chip');
        var x = isLabel ? (getComputedStyle(star).flexDirection === 'row-reverse' ? r.right - 1.5 : r.left + 1.5) : r.left + r.width / 2;
        var y = r.top + r.height / 2;
        star.classList.toggle('is-near', Math.hypot(e.clientX - x, e.clientY - y) < 65);
      });
    }, { passive:true });
    host.addEventListener('pointerleave', clear);
  }
  initNavHighlight();

  function reserveScrambleHeight(el, text){
    var computed = getComputedStyle(el);
    var width = el.getBoundingClientRect().width;
    if (!width) return;
    el.style.minHeight = '';
    var probe = el.cloneNode(false);
    var escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    probe.classList.remove('scramble');
    probe.innerHTML = escaped.split('\n').join('<br>');
    probe.style.cssText = [
      'position:absolute','left:-10000px','top:0','visibility:hidden','pointer-events:none',
      'display:block','box-sizing:border-box','width:'+width+'px','height:auto','min-height:0',
      'max-height:none','overflow:visible','margin:0','padding:0','border:0',
      'font-size:'+computed.fontSize,'font-weight:'+computed.fontWeight,
      'line-height:'+computed.lineHeight,'letter-spacing:'+computed.letterSpacing
    ].join(';');
    document.body.appendChild(probe);
    var readableFont = getComputedStyle(document.documentElement).getPropertyValue('--font').trim() || getComputedStyle(document.body).fontFamily;
    var states = [
      { font:computed.fontFamily, weight:computed.fontWeight, spacing:computed.letterSpacing },
      { font:readableFont, weight:'500', spacing:'0.01em' },
      { font:'ui-monospace, monospace', weight:computed.fontWeight, spacing:computed.letterSpacing }
    ];
    var heights = states.map(function(state){
      probe.style.fontFamily = state.font;
      probe.style.fontWeight = state.weight;
      probe.style.letterSpacing = state.spacing;
      return probe.getBoundingClientRect().height;
    });
    probe.remove();
    el.style.minHeight = Math.ceil(Math.max.apply(Math, heights)) + 'px';
  }
  function initScramble(){
    var scrambleElements = Array.prototype.slice.call(document.querySelectorAll('.scramble'));
    function reserveAll(){ scrambleElements.forEach(function(el){ reserveScrambleHeight(el, el.__scrambleText || readWithBreaks(el)); }); }
    scrambleElements.forEach(function(el){
      var original = readWithBreaks(el);
      el.__scrambleText = original;
      reserveScrambleHeight(el, original);
      renderPlain(el, original);

      if (reduceMotionQuery.matches){
        if (hoverCapable){
          el.addEventListener('mouseenter', function(){ el.classList.add('decrypted'); });
          el.addEventListener('mouseleave', function(){ el.classList.remove('decrypted'); });
        } else {
          var obsStatic = new IntersectionObserver(function(entries){
            entries.forEach(function(entry){ el.classList.toggle('decrypted', entry.isIntersecting); });
          }, { threshold: 0.3 });
          obsStatic.observe(el);
        }
        return;
      }

      var fx = new TextScramble(el);
      if (hoverCapable){
        // laisse un delai avant de repasser en cursive : sortir/rentrer vite
        // de l'element (survol de la souris qui tremble, geste hesitant) ne
        // doit pas relancer l'animation a chaque fois.
        var leaveTimer = null;
        el.addEventListener('mouseenter', function(){
          clearTimeout(leaveTimer);
          leaveTimer = null;
          // deja lisible (stable ou en attente de re-encryptage) : on annule
          // juste le retour prevu, sans rejouer la vague de decryptage.
          if (el.classList.contains('decrypted')) return;
          el.classList.add('decrypted');
          fx.setText(original, true);
        });
        el.addEventListener('mouseleave', function(){
          clearTimeout(leaveTimer);
          leaveTimer = setTimeout(function(){
            fx.setText(original, false).then(function(){ el.classList.remove('decrypted'); });
          }, 2500);
        });
      } else {
        var obs = new IntersectionObserver(function(entries){
          entries.forEach(function(entry){
            if (entry.isIntersecting){
              el.classList.add('decrypted');
              fx.setText(original, true);
            } else {
              fx.setText(original, false).then(function(){ el.classList.remove('decrypted'); });
            }
          });
        }, { threshold: 0.3 });
        obs.observe(el);
      }
    });
    window.addEventListener('resize', reserveAll, { passive:true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserveAll);
  }

  // ---- everything above is markup/behaviour wiring; the actual content
  // (texts, projects, favori) is fetched once from data.json so it can be
  // edited from /admin.html without touching any code. When a preview embeds
  // the data inline (window.__SITE_DATA__ — see the artifact build step),
  // that's used instead of fetching the sibling file. ----
  // `cache: 'no-cache'` = revalider systematiquement, pas « ne pas mettre en
  // cache ». GitHub Pages sert data.json avec max-age=600 : sans ca, un
  // navigateur garde jusqu'a 10 minutes le contenu d'avant l'enregistrement
  // depuis l'admin. Le fichier porte un ETag, donc la revalidation renvoie
  // presque toujours un 304 vide.
  var loadSiteData = window.__SITE_DATA__
    ? Promise.resolve(window.__SITE_DATA__)
    : fetch('data.json', { cache: 'no-cache' }).then(function(res){ return res.json(); });

  loadSiteData
    .then(function(data){
      var site = data.site || {};
      var projects = data.projects || [];
      // les cartes en ont besoin pour signaler le favori ; renseigné avant
      // renderGrids, qui est ce qui les fabrique
      favoriId = site.favoriProjectId || null;
      favoriGroupId = site.favoriGroupId || null;
      applySiteTexts(site);
      applySections(site);
      renderSkills(site);
      initSkillStars();
      applyStageCta(site);
      applyFavori(site, projects);
      renderTimeline(site.timeline);
      window.__ALL_PROJECTS__ = projects;   // le filtre par tag re-rend la grille
      renderCatalogueSelection(site, projects);
      renderCreatorTools(site, projects);
      var themesTrack = document.getElementById('catalogue-theme-track');
      if (themesTrack) initCatalogueThemes(themesTrack, site);
      renderProjectsPage(site, projects);
      renderGroupDetail(site, projects);
      renderGrids(site, projects);
      renderProjectDetail(site, projects);
      initScramble();
      if (['#tous-les-projets', '#catalogue-selection-title', '#formats-verticaux', '#apropos', '#outils', '#js-favori', '#js-featured-title'].includes(location.hash)){
        var target = document.getElementById(location.hash.slice(1));
        if (target) requestAnimationFrame(function(){ target.scrollIntoView({ behavior:'instant' }); });
      }
    })
    .catch(function(err){
      console.error('Impossible de charger data.json', err);
      // fall back to whatever static markup is already in the page,
      // and still wire up the scramble effect on it.
      initScramble();
    });
})();
