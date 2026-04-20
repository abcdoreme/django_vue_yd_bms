<template>
    <!-- 搜索框 -->
    <div>
    <el-input
        v-model="searchKeyword"
        placeholder="请输入MAC或SN搜索"
        style="width: 300px; margin-bottom: 10px;"
        @keyup.enter="handleSearch"
    />
    <el-button type="primary" @click="handleSearch" style="margin-left: 10px; margin-bottom: 10px;"><el-icon><Search /></el-icon>搜索</el-button>
    <el-button @click="handleReset" style=" margin-bottom: 10px;"><el-icon><Refresh /></el-icon>重置</el-button>
    </div>
    <!-- <el-scrollbar> -->
        <el-table :data="records" max-height="5000" stripe border  >
            <el-table-column fixed prop="mac" label="MAC" />
            <el-table-column prop="gponsn" label="GPON SN" />
            <el-table-column prop="userpass" label="User密码" />
            <el-table-column prop="ssid" label="SSID" />
            <el-table-column prop="psk" label="WiFi密码" />
            <el-table-column prop="password" label="Password" />
            <el-table-column fixed="right" label="操作" max-width="120">
                <template #default="scope">
                    <el-button link type="primary" size="default" @click="handleDetail(scope.row)" >
                    Detail
                    </el-button>
                    <el-button link type="primary" size="default" @click="handleMod(scope.row)">Edit</el-button>
                </template>
            </el-table-column>
        </el-table>
    <!-- </el-scrollbar> -->
    <!-- 分页 -->
    <el-pagination
      v-if="total > 0"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="currentPage"
      :page-sizes="[10, 30, 50, 100]"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      style="margin-top: 20px;"
    />

    <el-dialog v-model="dialogFormVisible" title="修改设备信息" width="500" >
        <el-form :model="form">
        <el-form-item label="MAC" :label-width="formLabelWidth">
            <el-input v-model="form.mac" autocomplete="off" disabled />
        </el-form-item>
        <el-form-item label="GPON SN" :label-width="formLabelWidth">
            <el-input v-model="form.sn" autocomplete="off" disabled />
        </el-form-item>
        <el-form-item label="普通用户密码" :label-width="formLabelWidth">
            <el-input v-model="form.userpass" autocomplete="off" id="userpass" />
        </el-form-item>
        <el-form-item label="Password" :label-width="formLabelWidth">
            <el-input v-model="form.password" autocomplete="off" id="password" />
        </el-form-item>
        <el-form-item label="连接模式" :label-width="formLabelWidth">
            <el-select v-model="form.shortconn" placeholder="请选择和平台之间的连接模式">
            <el-option
                v-for="conn in connOptions"
                :key="conn.value"
                :label="conn.label"
                :value="conn.value">
            </el-option>
            </el-select>
        </el-form-item>
        <el-form-item label="设备型态" :label-width="formLabelWidth">
            <el-select v-model="form.haswifi" placeholder="请选择设备型态">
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
        </el-form>
        <template #footer>
        <div class="dialog-footer">
            <el-button @click="dialogFormVisible = false">取消</el-button>
            <el-button type="primary" @click="postModDevice()">提交</el-button>
        </div>
        </template>
    </el-dialog>

</template>


<script setup>

import { onMounted, ref, reactive, h, computed } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { ElMessageBox, ElSwitch, ElLoading } from 'element-plus';
import { Refresh, Search } from '@element-plus/icons-vue';

const router = useRouter();

const dialogFormVisible = ref(false);
const formLabelWidth = '100px';

const isFocused = ref(false);

const searchKeyword = ref();
const pageSize = ref(10);
const currentPage = ref(1);
const total = ref(0);

const records = ref([]);
const fetchRecord = () => {
    axios
        .get('/api/v1/records/',{
            params: {
                page: currentPage.value,
                page_size: pageSize.value,
                keyword: searchKeyword.value || undefined // 如果为空就不传
            }
        })
        .then((response) => {
            records.value = response.data.results;
            total.value = response.data.count;
            console.log("records:", response.data);
        })
        .catch((error) => {
            console.log("获取Records信息失败！", error);
        })
}


const handleSearch = () => {
    currentPage.value = 1; // 搜索时重置到第一页
    fetchRecord();
}

const handleReset = () => {
  searchKeyword.value = '';
  currentPage.value = 1;
  fetchRecord();
};

const handleSizeChange = (val) => {
    pageSize.value = val;
    currentPage.value = 1; // 重置到第一页
    fetchRecord();
}

const handleCurrentChange = (val) => {
    currentPage.value = val;
    fetchRecord();
}

// 计算过滤后的数据
const filteredData = computed(() => {
  if (searchKeyword.value) {
    return records.value.filter(item =>
      item.name.includes(searchKeyword.value) ||
      item.email.includes(searchKeyword.value)
    );
  }
  return mockData.value;
});

// 计算当前页的数据
const tableData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  total.value = filteredData.value.length;
  return filteredData.value.slice(start, end);
});

const handleDetail = (row) => {
  console.log('detail click:', row.mac);
  router.push({ name: 'RecordDetail', params: {mac: row.mac}});
}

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
  haswifi: 0,
  province: 'OTR',
  shortconn: 1,
  heartbeat: 180
});

const handleMod = (row) => {
    form.id = row.id;    
    form.mac = row.mac;
    form.sn = row.gponsn;
    form.psk = row.psk;
    form.ssid = row.ssid;
    form.userpass = row.userpass;
    form.province = row.province;
    form.password = row.password;
    form.shortconn = row.shortconn == true ? 1 : 0;
    form.heartbeat = row.heartbeat;
    form.haswifi = row.haswifi;

    console.log('mod click:', row.mac, ",shorconn:", form.shortconn);

    dialogFormVisible.value = true;
}

const postModDevice = () => {
    console.log("haswifi=" + form.haswifi + ",short=" + form.shortconn);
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
        .patch(`/api/v1/records/${form.id}/`, data)
        .then((response) => {
            loading.close();
            if(response.status == 200){
                console.log("update success!!!");                
                dialogFormVisible.value = false;
                ElMessageBox({
                    title: '提示',
                    message: h('p', null, [      
                        h('span', null, '修改成功！'),
                    ]),
                });
                // update records
                fetchRecord();
            }else{
                ElMessageBox({
                    title: '警告',
                    message: h('p', null, [      
                        h('span', null, '修改失败！'),
                    ]),
                });
            }
            // console.log("records:", records._rawValue[0].mac);
        })
        .catch((error) => {
            loading.close();
            console.log("更新Device失败！", error);
            ElMessageBox({
                title: '警告',
                message: h('p', null, [
                    h('span', null, '修改信息出错！'),
                ]),
            });
        })

}

onMounted(() => {
    fetchRecord();
});

</script>