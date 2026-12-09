<template>
  <UApp>
    <div class="f-shell">
      <a href="#main-content" class="f-skip">Skip to content</a>
      <FxCursor />
      <FxHeader />
      <main id="main-content" class="f-main f-container" tabindex="-1"><slot /></main>
      <FxFooter />
    </div>
  </UApp>
</template>
