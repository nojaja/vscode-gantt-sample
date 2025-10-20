<template>
  <GanttBoard />
</template>

<script>
import GanttBoard from './components/GanttBoard.vue';

export default {
  name: 'RootWrapper',
  components: {
    GanttBoard
  }
};
</script>

<style scoped>
/* minimal reset so the diagnostic and UI look consistent inside the webview */
#app { box-sizing: border-box; }
</style>
