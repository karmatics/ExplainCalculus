class ExplainCalculus {
  constructor() {
    this.reader = null;
    this.sidePanel = null;
    this.aardvark = null;
    this.rootElement = null;
    this.activePageId = 'ch01_zooming_in';
    this._pages = [];
  }

  async run(env) {
      if (this.rootElement) {
        this.destroy();
      }
      if (!env || !env.container) {
        throw new Error('[ExplainCalculus] run() requires an environment object with a valid container.');
      }

      if (typeof DomBasics !== 'undefined' && typeof DomBasics.run === 'function') {
        DomBasics.run();
      }

      this.env = env;
      this.rootElement = env.container;
      globalThis._explainCalculusInstance = this;

      document.documentElement.style.overflowY = 'auto';
      document.body.style.overflowY = 'auto';

      this.rootElement.style.overflowX = 'hidden';
      this.rootElement.style.overflowY = 'visible';
      this.rootElement.style.height = 'auto';
      this.rootElement.style.minHeight = '100vh';
      this.rootElement.style.width = '100%';
      this.rootElement.style.boxSizing = 'border-box';

      const pages = [
        {
          id: 'ch01_zooming_in',
          title: '1. Zooming In & Slicing Fine',
          docClass: () => globalThis.Chapter01_ZoomingIn
        },
        {
          id: 'ch02_velocity_curve',
          title: '2. Tracing the Change Curve',
          docClass: () => globalThis.Chapter02_VelocityCurve
        }
      ];
      this._pages = pages;

      this.reader = new DocumentReader({
        container: env.container,
        brandTitle: 'ExplainCalculus',
        brandIcon: '📐',
        dossierId: 'ExplainCalculus',
        pages: pages,
        itemNotes: globalThis.CadPlanItemNotes || null,
        itemNotesClass: globalThis.CadPlanItemNotes || null,
        editorClass: globalThis.CadPlanDocumentEditor || null
      });

      this.activePageId = this.reader.currentPageId || 'ch01_zooming_in';

      const origSwitchPage = this.reader.switchPage.bind(this.reader);
      this.reader.switchPage = (pageId, updateUrl = true) => {
        origSwitchPage(pageId, updateUrl);
        this._syncSidebarActiveState(pageId);
      };

      await this.reader.init();

      if (typeof CadPlanAardvark !== 'undefined') {
        this.aardvark = new CadPlanAardvark({
          container: this.rootElement,
          dossierId: 'ExplainCalculus',
          itemNotes: globalThis.CadPlanItemNotes || null,
          documentReader: this.reader
        });
        this.aardvark.init();
        this.reader.aardvark = this.aardvark;
      }

      if (typeof SidePanel !== 'undefined') {
        this.sidePanel = new SidePanel('left', 290, null);
        this.reader.options.sidePanel = this.sidePanel;
        this._buildSidePanelNavigation(pages);
        this._syncSidebarActiveState(this.reader.currentPageId);
        if (window.innerWidth >= 860) {
          this.sidePanel.open();
        }
      }

      return this;
    }

  _buildSidePanelNavigation(pages) {
      if (!this.sidePanel) return;
      this.sidePanel.header.innerHTML = '';

      const headerTitle = makeElement('div', {
        style: {
          fontFamily: 'var(--dr-font-mono, monospace)',
          fontSize: '11px',
          fontWeight: '800',
          color: '#00f2fe',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          flex: '1'
        }
      }, [makeElement('span', {}, '📐'), makeElement('span', {}, 'ExplainCalculus Book')]);

      const closeBtn = makeElement('button', {
        className: 'dr-nav-btn',
        style: { padding: '3px 8px', fontSize: '10px', borderRadius: '4px' },
        onclick: () => this.sidePanel.close()
      }, '✕');

      this.sidePanel.header.append(headerTitle, closeBtn);

      const container = this.sidePanel.contentContainer;
      container.innerHTML = '';
      container.style.cssText = 'flex: 1; overflow-y: auto; overflow-x: hidden; padding: 12px; display: flex; flex-direction: column; gap: 10px; font-family: system-ui, sans-serif;';

      const banner = makeElement('div', {
        style: {
          background: 'rgba(0, 242, 254, 0.08)',
          border: '1px solid rgba(0, 242, 254, 0.25)',
          borderRadius: '8px',
          padding: '8px 10px',
          fontSize: '11px',
          color: '#cbd5e1',
          lineHeight: '1.45'
        }
      }, [
        makeElement('strong', { style: { color: '#00f2fe', display: 'block', marginBottom: '2px' } }, 'Interactive Living Book'),
        'Hover any block & click 💬 Comment to ask questions, then bundle them in 💬 Comments Hub.'
      ]);
      container.appendChild(banner);

      pages.forEach((page) => {
        const doc = page.docClass ? page.docClass() : null;
        const manifest = doc?.manifest ? doc.manifest() : [];
        const isCur = page.id === this.activePageId;
        const labCount = manifest.reduce((acc, sec) => acc + (sec.blocks || []).filter(b => b.type === 'component').length, 0);

        const card = makeElement('div', {
          className: `ec-chapter-card ${isCur ? 'active' : ''}`,
          'data-page-id': page.id
        });

        const headerRow = makeElement('div', {
          className: 'ec-chapter-header-row',
          onclick: () => this.selectChapter(page.id, null)
        }, [
          makeElement('span', {
            className: 'ec-chapter-chevron',
            style: { fontSize: '9px', color: '#64748b', width: '10px', flexShrink: '0', marginTop: '3px' }
          }, isCur ? '▼' : '▶'),
          makeElement('span', { style: { fontSize: '12px', fontWeight: '700', color: '#f8fafc', flex: 1 } }, page.title),
          labCount > 0 ? makeElement('span', {
            style: {
              background: 'rgba(0,242,254,0.18)',
              color: '#00f2fe',
              border: '1px solid rgba(0,242,254,0.4)',
              fontSize: '9px',
              padding: '1px 6px',
              borderRadius: '4px',
              fontWeight: '800',
              flexShrink: '0'
            }
          }, `⚡ ${labCount} Labs`) : null
        ]);
        card.appendChild(headerRow);

        const secList = makeElement('div', {
          className: 'ec-chapter-sections-list',
          style: {
            display: isCur ? 'flex' : 'none',
            flexDirection: 'column',
            gap: '3px',
            padding: '4px 8px 8px 14px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(5, 8, 17, 0.7)'
          }
        });

        manifest.forEach((sec) => {
          const targetId = sec.blocks?.[0]?.id || (sec.section ? `sec-${sec.section}` : null);
          secList.appendChild(makeElement('div', {
            className: 'ec-section-item',
            onclick: (e) => {
              e.stopPropagation();
              this.selectChapter(page.id, targetId);
            }
          }, `• ${sec.title}`));
        });

        card.appendChild(secList);
        container.appendChild(card);
      });
    }
  selectChapter(pageId, targetBlockId = null) {
    const isPageChange = this.activePageId !== pageId;
    this.activePageId = pageId;
    this._syncSidebarActiveState(pageId);

    if (window.innerWidth < 860 && this.sidePanel) {
      this.sidePanel.close();
    }

    if (this.reader && isPageChange) {
      this.reader.switchPage(pageId, true);
    }

    if (targetBlockId && this.reader) {
      setTimeout(() => this.reader.highlightTarget(targetBlockId), isPageChange ? 220 : 50);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  _syncSidebarActiveState(pageId) {
      this.activePageId = pageId;
      if (!this.sidePanel || !this.sidePanel.contentContainer) return;
      this.sidePanel.contentContainer.querySelectorAll('.ec-chapter-card').forEach((card) => {
        const isCur = card.dataset.pageId === pageId;
        card.classList.toggle('active', isCur);
        const list = card.querySelector('.ec-chapter-sections-list');
        if (list) list.style.display = isCur ? 'flex' : 'none';
        const chev = card.querySelector('.ec-chapter-chevron');
        if (chev) chev.textContent = isCur ? '▼' : '▶';
      });
    }
  destroy() {
    if (this.aardvark) {
      this.aardvark.destroy();
      this.aardvark = null;
    }
    if (this.sidePanel) {
      this.sidePanel.destroy();
      this.sidePanel = null;
    }
    if (this.reader && typeof this.reader.destroy === 'function') {
      try { this.reader.destroy(); } catch (e) {}
      this.reader = null;
    }
    if (typeof UITools !== 'undefined' && typeof UITools.setSafeArea === 'function') {
      UITools.setSafeArea({ left: 0, right: 0, top: 0, bottom: 0 });
    }
    if (globalThis._explainCalculusInstance === this) globalThis._explainCalculusInstance = null;
    this.rootElement = null;
  }
}

globalThis.ExplainCalculus = ExplainCalculus;
if (typeof module !== 'undefined' && module.exports) module.exports = ExplainCalculus;