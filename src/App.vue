<style scoped>
.layout-container-demo .el-header {
  position: relative;
  background-color: var(--el-color-primary-light-7);
  color: var(--el-text-color-primary);
}
.layout-container-demo .el-aside {
  color: var(--el-text-color-primary);
  background: var(--el-color-primary-light-8);
}
.layout-container-demo .el-menu {
  border-right: none;
}
.layout-container-demo .el-main {
  padding: 0;
}
.layout-container-demo .toolbar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  right: 20px;
}
.el-menu-item {
    color: #111214;
}

.el-menu-item:hover {
    background-color: #383850;
    color: #fff;
}

.el-menu-item.is-active {
    background-color: #1890ff;
    color: #fff;
}

.main-content {
    flex: 1;
    min-height: 100%;
}


</style>

<template>
<!-- <main class="main-content"> -->
  <div class="common-layout">
    <el-container>
      <el-header>
        <h2>插件管理平台</h2>
      </el-header>
      <el-container>
        <el-aside width="200px">
          <el-scrollbar>
            <el-menu :default-active="activeIndex" @select="handleSelect">
              <el-menu-item index="/" key="record">
                <template #title>
                  <el-icon><Coin /></el-icon>设备信息
                </template>
              </el-menu-item>
              <el-menu-item index="/addDevice" key="device">
                <template #title>
                  <el-icon><Setting /></el-icon>添加设备
                </template>
              </el-menu-item>
            </el-menu>
          </el-scrollbar>
        </el-aside>
        <el-container>
          <el-main>
            <RouterView />
          </el-main>
          <el-footer></el-footer>
        </el-container>
      </el-container>
    </el-container>
  </div>
<!-- </main> -->
</template>

<script setup>

import { RouterLink, RouterView } from 'vue-router'
import { ref, watch } from 'vue'
import { Menu as IconMenu, Message, Setting, Coin } from '@element-plus/icons-vue'

import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

const activeIndex = ref('/');

const handleSelect = (index) => {
  console.log('path=', route.path, "index=", index);
  // if(index == 1){
  //   router.push({ name: 'home'});
  // }else if(index == 2){
  //   router.push({ name: 'AddDevice'});
  // }
  router.push(index)
}

watch(route, (newRoute) => {
  // if(newRoute.path == '/addDevice'){
  //   activeIndex.value = '2';
  // }else{
  //   activeIndex.value = '1';
  // }
  // 详情页面不改变menu高亮
  if(newRoute.path == '' || newRoute.path == '/' || newRoute.path == '/addDevice'){
    activeIndex.value = newRoute.path;
  }
  
  // console.log("watch route,activeIndex=", activeIndex.value);
});

</script>