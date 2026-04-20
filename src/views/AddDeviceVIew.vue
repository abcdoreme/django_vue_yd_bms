<template>
    <!-- <h2 class="form-title">添加Device</h2>         -->
    <el-form ref="formRef" :model="form" label-width="auto" style="max-width: 600px">
        <el-form-item label="MAC" :label-width="formLabelWidth">
            <el-input v-model="form.mac" autocomplete="off" id="mac" placeholder="请输入不带:和-的MAC地址" />
        </el-form-item>
        <el-form-item label="GPON SN" :label-width="formLabelWidth">
            <el-input v-model="form.sn" autocomplete="off" id="gponsn" placeholder="请输入12个字符长度的GPON SN" />
        </el-form-item>
        <el-form-item label="普通用户密码" :label-width="formLabelWidth">
            <el-input v-model="form.userpass" autocomplete="off" id="userpass" />
        </el-form-item>
        <el-form-item label="Password" :label-width="formLabelWidth">
            <el-input v-model="form.password" autocomplete="off" id="password" />
        </el-form-item>
        <el-form-item label="连接模式" :label-width="formLabelWidth">
            <el-select v-model="form.shortconn" placeholder="请选择和平台之间的连接模式" id="shortconn">
            <el-option
                v-for="conn in connOptions"
                :key="conn.value"
                :label="conn.label"
                :value="conn.value">
            </el-option>
            </el-select>
        </el-form-item>
        <el-form-item label="设备形态" :label-width="formLabelWidth">
            <el-select v-model="form.haswifi" placeholder="请选择设备形态" id="haswifi">
            <el-option
                v-for="wifi in wifiOptions"
                :key="wifi.value"
                :label="wifi.label"
                :value="wifi.value">
            </el-option>
            </el-select>
        </el-form-item>
        <el-form-item v-if="form.haswifi" label="SSID后四位" :label-width="formLabelWidth">
            <el-input v-model="form.ssid" autocomplete="off" id="ssid"/>
        </el-form-item>
        <el-form-item v-if="form.haswifi" label="WiFi密码" :label-width="formLabelWidth">
            <el-input v-model="form.psk" autocomplete="off" id="psk"/>
        </el-form-item>
        <el-form-item label="省份码" :label-width="formLabelWidth">
            <el-input v-model="form.province" autocomplete="off" />
        </el-form-item>
        <el-form-item label="心跳周期(秒)" :label-width="formLabelWidth">
            <el-input v-model="form.heartbeat" autocomplete="off" id="heartbeat" />
        </el-form-item>
    <el-form-item>
        <el-button type="primary" @click="onSubmit">创建</el-button>
        <el-button @click="onRest">重置</el-button>
    </el-form-item>
  </el-form>

</template>




<script setup>

import { onMounted, ref, reactive, h } from 'vue';
import axios from 'axios';
import { ElMessageBox, ElLoading } from 'element-plus';

const formRef = ref()

const formLabelWidth = '100px';

const connOptions = [
    {
        value: 1,
        label: '短连接'
    },
    {
        value: 0,
        label: '长连接'
    }
]

const wifiOptions = [
    {
        value: 1,
        label: '带WiFi'
    },
    {
        value: 0,
        label: '不带WiFi'
    }
]

const form = reactive({
  mac: '',
  sn: '',
  ssid: '',
  psk: '',
  userpass: '',
  password: '',
  haswifi: '',
  province: 'OTR',
  shortconn: '',
  heartbeat: 180
});


function onSubmit()
{
    console.log('submit!mac=' + form.mac + ',sn=' + form.sn + ',haswifi=' + form.haswifi + ',shortconn=' + form.shortconn);
    const macPattern = /^[0-9A-Fa-f]{12}$/;
    if(!macPattern.test(form.mac)){
        ElMessageBox({
            title: '警告',
            message: h('p', null, [
                h('span', null, '请输入正确的'),  
                h('i', { style: 'color: red' }, 'MAC'),
                h('span', null, '！'),
            ]),
        })
        document.getElementById('mac').focus();
        return;
    }

    const snPattern = /^([0-9A-Za-z]{4})([0-9A-Fa-f]{8})$/;
    if(!snPattern.test(form.sn)){
        ElMessageBox({
            title: '警告',
            message: h('p', null, [            
                h('span', null, '请输入正确的'),  
                h('i', { style: 'color: red' }, 'GPON SN'),
                h('span', null, '！'),
            ]),
        })
        document.getElementById('gponsn').focus();
        return;
    }
    if(form.userpass == ''){
        ElMessageBox({
            title: '警告',
            message: h('p', null, [            
                h('i', { style: 'color: red' }, '普通用户密码'),
                h('span', null, '不能为空！'),
            ]),
        })
        document.getElementById('userpass').focus();
        return;
    }

    if(form.password == ''){
        ElMessageBox({
            title: '警告',
            message: h('p', null, [            
                h('i', { style: 'color: red' }, 'Password'),
                h('span', null, '不能为空！'),
            ]),
        })
        document.getElementById('password').focus();
        return;
    }

    if(form.shortconn === ''){
        ElMessageBox({
            title: '警告',
            message: h('p', null, [            
                h('span', null, '请选择正确的'),  
                h('i', { style: 'color: red' }, '连接模式'),
                h('span', null, '！'),
            ]),
        })
        document.getElementById('shortconn').focus();
        return;
    }

    if(form.haswifi === ''){
        ElMessageBox({
            title: '警告',
            message: h('p', null, [            
                h('span', null, '请选择正确的'),  
                h('i', { style: 'color: red' }, '设备形态'),
                h('span', null, '！'),
            ]),
        })
        document.getElementById('haswifi').focus();
        return;
    }

    if(form.haswifi == 1){
        if(form.ssid == '' || form.ssid.length != 4){
            ElMessageBox({
                title: '警告',
                message: h('p', null, [    
                    h('span', null, '请输入正确的'),        
                    h('i', { style: 'color: red' }, 'SSID后四位'),
                    h('span', null, '！'),
                ]),
            })
            document.getElementById('ssid').focus();
            return;
        }

        if(form.psk == ''){
            ElMessageBox({
                title: '警告',
                message: h('p', null, [            
                    h('i', { style: 'color: red' }, 'WiFi密码'),
                    h('span', null, '不能为空！'),
                ]),
            })
            document.getElementById('psk').focus();
            return;
        }
    }

    const numberPattern = /^\d+$/;
    if(!numberPattern.test(form.heartbeat)){
        ElMessageBox({
            title: '警告',
            message: h('p', null, [      
                h('span', null, '请正确输入'),      
                h('i', { style: 'color: red' }, '心跳周期'),
                h('span', null, '！'),
            ]),
        })
        document.getElementById('heartbeat').focus();
        return;
    }

    const loading = ElLoading.service({
        lock: true,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
    })
    setTimeout(() => {
        loading.close()
    }, 10000);

    const data = {
        'mac': form.mac,
        'gponsn': form.sn,
        'haswifi': form.haswifi,
        'ssid': form.ssid,
        'psk': form.psk,
        'shortconn': form.shortconn,
        'heartbeat': form.heartbeat,
        'password': form.password,
        'userpass': form.userpass,
        'province': form.province,
    }

    axios
        .post(`/api/v1/records/`, data)
        .then((response) => {
            loading.close();
            console.log("status=" + response.status);
            if(response.status == 200 || response.status == 201){
                console.log("update success!!!");                
                // dialogFormVisible.value = false;
                ElMessageBox({
                    title: '提示',
                    message: h('p', null, [      
                        h('span', null, '创建成功！'),
                    ]),
                });
            }else{
                ElMessageBox({
                    title: '错误',
                    message: h('p', null, [      
                        h('span', null, '创建失败！'),
                    ]),
                });
            }
            // console.log("records:", records._rawValue[0].mac);
        })
        .catch((error) => {
            loading.close();
            console.log("创建Device失败！", error);
            if(error.response){
                if(error.response.data.mac){
                    ElMessageBox({
                        title: '错误',
                        message: h('p', null, [      
                            h('span', null, '创建失败，' + error.response.data.mac),
                        ]),
                    });
                }else if(error.response.data.gponsn){
                    ElMessageBox({
                        title: '错误',
                        message: h('p', null, [      
                            h('span', null, '创建失败，' + error.response.data.gponsn),
                        ]),
                    });
                }else{
                    ElMessageBox({
                        title: '错误',
                        message: h('p', null, [      
                            h('span', null, '创建失败，' + error.response.data),
                        ]),
                    });
                }                
            }else{
                ElMessageBox({
                    title: '错误',
                    message: h('p', null, [      
                        h('span', null, '创建失败，请检查信息是否正确！'),
                    ]),
                });
            }
        })
}


const defaultFormValues = {
    mac: '',
    sn: '',
    ssid: '',
    psk: '',
    userpass: '',
    password: '',
    haswifi: '',
    province: 'OTR',
    shortconn: '',
    heartbeat: 180
}
function onRest(){
    Object.assign(form, defaultFormValues);
}
</script>