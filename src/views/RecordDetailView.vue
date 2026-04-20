<style>

.highlight {
    color: #409EFF;
    font-weight: bold;
}

.status-active {
    color: #67C23A;
}

.status-inactive {
    color: #d41212;
}

.compact-button {
    margin-left: 10px;
    padding: 6px 10px;
    font-size: 12px;
}

</style>

<template>
<div v-if="device">
    <span>基本信息</span>
    <el-table
        :data="objectToArray"
        style="width: 100%"
        stripe
        border
        :show-header="false"
    >
        <el-table-column prop="key" label="属性" width="200">
        <template #default="scope">
            <span class="highlight">{{ formatKey(scope.row.key) }}</span>
        </template>
        </el-table-column>
        <el-table-column prop="value" label="值">
        <template #default="scope">
            
            <span v-if="scope.row.key === 'status'" 
                    :class="scope.row.value === 1 ? 'status-active' : 'status-inactive'">
                {{ scope.row.value === 1 ? "在线" : '离线' }}
            </span>
            <el-button 
                type="primary" 
                size="small" 
                class="compact-button"
                @click="handleOnline('edit', scope.row)"
                v-if="scope.$index === objectToArray.length - 1">
                <el-icon><Refresh /></el-icon>
                唤醒设备
              </el-button>
        </template>
        </el-table-column>        
    </el-table>
    <br><br><hr><br/>
    <span>插件信息</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
    <el-button 
        type="primary" 
        size="default" 
        class="compact-button"
        @click="dialogFormVisible = true">
        <el-icon><CirclePlus /></el-icon>
        安装插件
    </el-button>
    <el-button 
        type="primary" 
        size="default" 
        class="compact-button"
        @click="refreshPluginList">
        <el-icon><Refresh /></el-icon>
        刷新列表
    </el-button>
    <el-table :data="device.pluginList" style="width: 100%" stripe border>
        <el-table-column prop="Plugin_Name" label="插件名称" />
        <el-table-column prop="Version" label="版本号" />
        <el-table-column prop="Run" label="状态" >
            <template #default="scope">
                <span :class="scope.row.Run === 1 ? 'status-active' : 'status-inactive'">
                    {{ scope.row.Run === 1 ? "Running" : 'Stoped' }}
                </span>
            </template>
        </el-table-column>
        <el-table-column fixed="right" label="操作" max-width="100">
            <template #default="scope">
                <el-button link type="primary" size="default" @click="handlePluginAction('run', scope.row)" >启动</el-button>
                <el-button link type="primary" size="default" @click="handlePluginAction('stop', scope.row)">停止</el-button>
                <el-button link type="primary" size="default" @click="handlePluginAction('reset', scope.row)" >复位</el-button>
                <el-button link type="primary" size="default" @click="handlePluginAction('uninstall', scope.row)">卸载</el-button>
            </template>
        </el-table-column>
    </el-table>
</div>
<div v-else>
    <span>设备信息获取中...</span>
</div>

<el-dialog v-model="dialogFormVisible" title="修改设备信息" width="500" >
    <el-form :model="form">
    <el-form-item label="插件名称" :label-width="formLabelWidth">
        <el-input v-model="form.pluginName" autocomplete="off" id="pluginname" />
    </el-form-item>
    <el-form-item label="版本号" :label-width="formLabelWidth">
        <el-input v-model="form.pluginVersion" autocomplete="off" id="pluginversion" />
    </el-form-item>
    <el-form-item label="文件大小" :label-width="formLabelWidth">
        <el-input v-model="form.pluginSize" autocomplete="off" id="pluginsize" />
    </el-form-item>
    <el-form-item label="下载地址" :label-width="formLabelWidth">
        <el-input v-model="form.url" autocomplete="off" id="url" />
    </el-form-item>
    </el-form>
    <template #footer>
    <div class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button type="primary" @click="postPluginInstall()">提交</el-button>
    </div>
    </template>
</el-dialog>

</template>

<script setup>

import { onMounted, ref, computed, reactive, h } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import { Refresh, Edit, Check, CirclePlus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox, ElLoading } from 'element-plus';

const route = useRoute();
const router = useRouter();
const dialogFormVisible = ref(false);
const formLabelWidth = '100px';
const device = ref(null);
const objectToArray = ref([]);
// 显示属性控制
const displayProperties = ref({
    'mac': '1',
    'gponsn': '1',
    'tr069': '1',
    'status': '1',
});

// 初始化显示属性（默认显示部分属性）
// const initDisplayProperties = () => {
//     const defaultDisplay = ['mac', 'gponsn', 'tr069', 'status'];
//     allPropertyKeys.value.forEach(key => {
//         displayProperties.value[key] = defaultDisplay.includes(key);
//     });
// };

const fetchDeviceDetail = () => {
    const mac = route.params.mac;
    axios
        .get(`/api/v1/devices/by_mac/?mac=${mac}`,{
        })
        .then((response) => {
            device.value = response.data;
            console.log("fetchDeviceDetail:", device.value);
            console.log("mac:", device.value.mac);
            // 将对象转换为数组格式
            // objectToArray.value = computed(() => {
            //     return Object.entries(device.value).map(([key, value]) => ({
            //         key,
            //         value
            //     }))
            // });
            objectToArray.value = Object.entries(device.value).map(([key, value]) => ({ key, value })).filter(item => displayProperties.value[item.key]);
            console.log("defalutDisplay:", displayProperties.value, "objecArray:", objectToArray.value);
        })
        .catch((error) => {
            console.log("获取Device详细信息失败！", error);
        })
}

const formatKey = (key) => {
    const keyMap = {
        mac: 'MAC',
        gponsn: 'GPON SN',
        tr069: 'TR069地址',
        status: '在线状态'
    }
    return keyMap[key] || key
}

const refreshPluginList = () => {
    // 打开一个loading界面，防止重复操作
    const loading = ElLoading.service({
        lock: true,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
    })
    setTimeout(() => {
        loading.close()
    }, 10000);

    var action_zh = '刷新插件列表';
    const pluginAction = reactive({
        'action': 'list',
        'Plugin_Name': '',
        'Version': ''
    });

    axios
    .post(`/api/v1/devices/${device.value.id}/plugin_action/`, pluginAction)
    .then((response) => {
        loading.close();
        console.log("status:", response.status, "message:", response.data);
        if(response.status == 200){
            if(response.data.status == 'success'){
                console.log("plugin action success!!!");
                ElMessageBox({
                    title: '提示',
                    message: h('p', null, [      
                        h('span', null, action_zh, '成功！'),
                    ]),
                });
                
                // 重新获取参数
                fetchDeviceDetail();
            }else{
                ElMessageBox({
                    title: '警告',
                    message: h('p', null, [      
                        h('span', null, action_zh, '失败！', response.data.result),
                    ]),
                });
            }
        }else{
            ElMessageBox({
                title: '警告',
                message: h('p', null, [      
                    h('span', null, action_zh, '失败！'),
                ]),
            });
        }        
    })
    .catch((error) => {
        loading.close();
        ElMessageBox({
            title: '警告',
            message: h('p', null, [      
                h('span', null, action_zh, '失败！'),
            ]),
        });
    })
}

const handleOnline = (action, row) => {
    const loading = ElLoading.service({
        lock: true,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
    })
    setTimeout(() => {
        loading.close()
    }, 10000);

    const onlineData = reactive({
        'mac': device.value.mac,
        'tr069': device.value.tr069
    });

    axios
    .post(`/api/v1/devices/${device.value.id}/online/`, onlineData)
    .then((response) => {
        loading.close();
        var action_zh = '唤醒设备';
        console.log("status:", response.status, "message:", response.data);
        if(response.status == 200){
            if(response.data.status == 'success'){
                console.log("plugin action success!!!");
                ElMessageBox({
                    title: '提示',
                    message: h('p', null, [      
                        h('span', null, action_zh, '成功！'),
                    ]),
                });
                
                // 重新获取参数
                fetchDeviceDetail();
            }else{
                ElMessageBox({
                    title: '警告',
                    message: h('p', null, [      
                        h('span', null, action_zh, '失败！', response.data.result),
                    ]),
                });
            }
        }else{
            ElMessageBox({
                title: '警告',
                message: h('p', null, [      
                    h('span', null, action_zh, '失败！'),
                ]),
            });
        }        
    })
    .catch((error) => {
        loading.close();
        ElMessageBox({
            title: '警告',
            message: h('p', null, [      
                h('span', null, action_zh, '失败！'),
            ]),
        });
    })

    // 重新获取参数
    fetchDeviceDetail();
};


const handlePluginAction = (action, row) => {
    // 打开一个loading界面，防止重复操作
    const loading = ElLoading.service({
        lock: true,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
    })
    setTimeout(() => {
        loading.close()
    }, 10000);

    var action_zh = '';
    switch (action) {
        case 'run':
            action_zh = '启动';
            break;
        case 'stop':
            action_zh = '停止';
            break;
        case 'reset':
            action_zh = '复位';
            break;
        case 'uninstall':
            action_zh = '卸载';
            break;
        default:
            ElMessage.warning('未知操作');
            return;
    }

    const pluginAction = reactive({
        'action': action,
        'Plugin_Name': row.Plugin_Name,
        'Version': row.Version
    });

    axios
    .post(`/api/v1/devices/${device.value.id}/plugin_action/`, pluginAction)
    .then((response) => {
        loading.close();
        console.log("status:", response.status, "message:", response.data);
        if(response.status == 200){
            if(response.data.status == 'success'){
                console.log("plugin action success!!!");
                ElMessageBox({
                    title: '提示',
                    message: h('p', null, [      
                        h('span', null, action_zh, '成功！'),
                    ]),
                });
                
                // 重新获取参数
                fetchDeviceDetail();
                // refreshPluginList();
            }else{
                ElMessageBox({
                    title: '警告',
                    message: h('p', null, [      
                        h('span', null, action_zh, '失败！', response.data.result),
                    ]),
                });
            }
        }else{
            ElMessageBox({
                title: '警告',
                message: h('p', null, [      
                    h('span', null, action_zh, '失败！'),
                ]),
            });
        }        
    })
    .catch((error) => {
        loading.close();
        ElMessageBox({
            title: '警告',
            message: h('p', null, [      
                h('span', null, action_zh, '失败！'),
            ]),
        });
    })
}

const form = reactive({
  pluginName: '',
  pluginVersion: '',
  pluginSize: '',
  url: ''
});
const handlePluginInstall = () => {
    
}
const postPluginInstall = () => {
    if(form.pluginName == ''){
        ElMessageBox({
            title: '警告',
            message: h('p', null, [      
                h('span', null, '请正确输入'),      
                h('i', { style: 'color: red' }, '插件名称'),
                h('span', null, '！'),
            ]),
        })
        document.getElementById('pluginname').focus();
        return;
    }

    if(form.pluginVersion == ''){
        ElMessageBox({
            title: '警告',
            message: h('p', null, [      
                h('span', null, '请正确输入'),      
                h('i', { style: 'color: red' }, '插件版本号'),
                h('span', null, '！'),
            ]),
        })
        document.getElementById('pluginversion').focus();
        return;
    }

    const numberPattern = /^\d+$/;
    if(!numberPattern.test(form.pluginSize)){
        ElMessageBox({
            title: '警告',
            message: h('p', null, [      
                h('span', null, '请正确输入'),      
                h('i', { style: 'color: red' }, '文件大小'),
                h('span', null, '！'),
            ]),
        })
        document.getElementById('pluginsize').focus();
        return;
    }

    if(form.pluginVersion == ''){
        ElMessageBox({
            title: '警告',
            message: h('p', null, [      
                h('span', null, '请正确输入'),      
                h('i', { style: 'color: red' }, '下载地址'),
                h('span', null, '！'),
            ]),
        })
        document.getElementById('url').focus();
        return;
    }

    // 打开一个loading界面，防止重复操作
    const loading = ElLoading.service({
        lock: true,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
    })
    setTimeout(() => {
        loading.close()
    }, 10000);

    const pluginAction = reactive({
        'action': 'install',
        'Plugin_Name': form.pluginName,
        'Version': form.pluginVersion,
        'Plugin_Size': form.pluginSize,
        'url': form.url
    });

    var action_zh = '安装';
    axios
    .post(`/api/v1/devices/${device.value.id}/plugin_action/`, pluginAction)
    .then((response) => {
        loading.close();
        console.log("status:", response.status, "message:", response.data);
        if(response.status == 200){
            if(response.data.status == 'success'){
                console.log("plugin action success!!!");
                ElMessageBox({
                    title: '提示',
                    message: h('p', null, [      
                        h('span', null, action_zh, '成功！'),
                    ]),
                });
                
                // 重新获取参数
                fetchDeviceDetail();
                dialogFormVisible.value = false;
            }else{
                ElMessageBox({
                    title: '警告',
                    message: h('p', null, [      
                        h('span', null, action_zh, '失败！', response.data.result),
                    ]),
                });
            }
        }else{
            ElMessageBox({
                title: '警告',
                message: h('p', null, [      
                    h('span', null, action_zh, '失败！'),
                ]),
            });
        }        
    })
    .catch((error) => {
        loading.close();
        ElMessageBox({
            title: '警告',
            message: h('p', null, [      
                h('span', null, action_zh, '失败！'),
            ]),
        });
    })
}

onMounted(() => {
    // initDisplayProperties();
    fetchDeviceDetail();
});

</script>