<template>
  <div class="gantt-board">
    <TaskList />
    <GanttCanvas />
  </div>
</template>

<script setup lang="ts">
import TaskList from './TaskList.vue';
import GanttCanvas from './GanttCanvas.vue';

// Debug: log when GanttBoard setup runs and when child components mount
console.log('GanttBoard: setup start');
</script>
