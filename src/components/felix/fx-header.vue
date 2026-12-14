<script setup lang="ts">
const { config, profile } = useContent()
const route = useRoute()
const menu = useTemplateRef<HTMLDetailsElement>('menu')
function closeMenu(restore = false) {
  if (!menu.value?.open) return
  menu.value.open = false
  if (restore) menu.value.querySelector('summary')?.focus()
}
watch(() => route.fullPath, () => closeMenu())
const active = (path: string) => route.path === path || path === '/blog' && route.path.startsWith('/post/')
</script>
<template>
  <header class="f-header">
    <div class="f-container f-header-inner">
      <NuxtLink to="/" class="f-brand" :aria-label="`${profile.name} home`">
        <span class="f-brand-mark" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M7 7v7m0-10v.2M12 4v10h3" /></svg></span>
        <span>{{ profile.name }}</span>
      </NuxtLink>
      <nav class="f-desktop-links" aria-label="Main navigation">
        <NuxtLink v-for="item in config.navItems" :key="item.path" :to="item.path" :aria-current="active(item.path) ? 'page' : undefined">{{ item.name }}</NuxtLink>
      </nav>
      <div class="f-header-tools">
        <FxSearch />
        <FxThemeToggle />
        <details ref="menu" class="f-mobile-menu" @keydown.esc.prevent="closeMenu(true)">
          <summary aria-label="Toggle navigation menu"><FxIcon name="menu" class="f-menu-open" /><FxIcon name="close" class="f-menu-close" /></summary>
          <nav aria-label="Main navigation">
            <NuxtLink v-for="item in config.navItems" :key="item.path" :to="item.path" :aria-current="active(item.path) ? 'page' : undefined" @click="closeMenu()">{{ item.name }}</NuxtLink>
          </nav>
        </details>
      </div>
    </div>
  </header>
</template>
<style scoped>
.f-header-inner { display:flex; align-items:center; gap:20px; min-height:80px; }
.f-brand { display:inline-flex; align-items:center; gap:8px; flex-shrink:0; min-height:44px; font-size:15px; font-weight:500; letter-spacing:-.025em; }
.f-brand-mark { display:grid; place-items:center; width:20px; height:20px; border-radius:5px; background:var(--f-ink); color:var(--f-bg); }
.f-brand-mark svg { width:20px; height:20px; }
.f-desktop-links { display:flex; align-items:center; gap:20px; margin-left:auto; }
.f-desktop-links a { display:inline-flex; align-items:center; min-height:44px; color:var(--f-muted); font-size:13px; }
.f-desktop-links a:hover,.f-desktop-links a[aria-current] { color:var(--f-ink); }
.f-header-tools { display:flex; align-items:center; gap:0; }
.f-mobile-menu { position:relative; display:none; }
.f-mobile-menu summary { display:grid; place-items:center; width:44px; height:44px; border-radius:10px; cursor:pointer; list-style:none; }
.f-mobile-menu summary::-webkit-details-marker { display:none; }
.f-mobile-menu summary::marker { content:''; }
.f-mobile-menu summary:hover { background:var(--f-panel); }
.f-mobile-menu summary svg { grid-area:1/1; width:18px; height:18px; }
.f-menu-close,.f-mobile-menu[open] .f-menu-open { display:none; }
.f-mobile-menu[open] .f-menu-close { display:block; }
.f-mobile-menu nav { position:absolute; z-index:40; top:48px; right:0; width:min(240px,calc(100vw - 48px)); padding:8px; border:1px solid var(--f-line); border-radius:14px; background:var(--f-bg); box-shadow:0 8px 24px #0000000a; }
.f-mobile-menu nav a { display:flex; align-items:center; min-height:44px; padding:8px 12px; border-radius:8px; color:var(--f-muted); font-size:14px; }
.f-mobile-menu nav a:hover,.f-mobile-menu nav a[aria-current] { background:var(--f-panel); color:var(--f-ink); }
@media(max-width:639px) { .f-desktop-links { display:none; } .f-header-inner { gap:8px; } .f-header-tools { margin-left:auto; } .f-mobile-menu { display:block; } }
</style>
