<template>
    <div class="login-warp">
        <div class="login-left">
            <div class="login-img">
                <img src="../../public/login.png" alt="logo">
            </div>
        </div>
        <div class="login-right">
            <div class="login-title">
                <h2>Welcome You</h2>
            </div>
            <el-form :model="form" class="login-form" :rules="rules" ref="ruleFormRef">
                <el-form-item class="label-style" prop="userName">
                    <el-input v-model="form.userName" class="el-input" placeholder="用户名" :prefix-icon="UserFilled" />
                </el-form-item>
                <el-form-item class="label-style" prop="passWord">
                    <el-input v-model="form.passWord" class="el-input" placeholder="密码" :prefix-icon="Lock" />
                </el-form-item>
                <el-form-item class="label-style" v-if="formType === 0">
                    <el-input v-model="form.validCode" class="el-input valid-code" placeholder="验证码"
                        :prefix-icon="View">
                        <template #append>
                            <span @click="getValidCode">
                                {{ validCode.timer ? validCode.validText : validCode.count + '秒后重试' }}
                            </span>
                        </template>
                    </el-input>
                    <!-- <el-button type="primary" class="el-button" @click="getValidCode">获取验证码</el-button> -->

                </el-form-item>
                <el-button type="primary" @click="submitForm()" class="login-btn">
                    {{ formType === 0 ? '注册' : '登录' }}
                </el-button>
            </el-form>
            <div class="register-btn">
                <el-link type="primary" @click="changeForm" class="el-link ">
                    {{ formType === 0 ? '返回登录' : '注册' }}
                </el-link>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'  //可以出现弹窗来提示信息
import { UserFilled, View, Lock } from '@element-plus/icons-vue';
import { ref, reactive } from 'vue'
import { getCode } from '../API/index.js'//引入API获取验证码接口
import { userAuthentication } from '../API/index.js'//引入API用户注册接口
import { login } from '../API/index.js'//引入API用户登录接口
import { useUserStore } from '../stores/user.js'//引入用户状态管理

//路由
const router = useRouter()
const route = useRoute()
//用户store
const userStore = useUserStore()
//=======================
//表单数据
const form = reactive({
    userName: '',
    passWord: '',
    validCode: '',
    email: ''
})
const img = new URL('../../../public/login.png', import.meta.url).href
//=====================================================
//切换表单状态
const formType = ref(0);
//创建表单ref
const ruleFormRef = ref();
//切换表单
const changeForm = () => {
    formType.value = formType.value === 0 ? 1 : 0;
}

//获取验证码倒计时
const validCode = reactive({
    validText: '获取验证码',
    count: 60,
    timer: true
})
//==================================
//点击获取验证码
//时间间隔函数=========================
const getValidCode = () => {
    if (!form.userName ) {
        return ElMessage({
            type: 'warning',
            message: '请输入用户名'
        });
    }
    if(validCode.timer === false){
        return;
    }
    if (validCode.timer) {
        validCode.timer = false;
        const time = setInterval(() => {
            validCode.count--;
            if (validCode.count === 0) {
                validCode.timer = true;
                validCode.count = 60;
                clearInterval(time);
            }
        }, 1000)
        getCode({ tel: form.userName }).then(({ data }) => {
            if (data.code === 10000) {
                ElMessage({
                    type: 'success',
                    message: '发送成功'
                })
            }
        })
    }
}
//===========================================
//账号校验
const validateUser = (rule, value, callback) => {
    if (!value) {
        callback(new Error('请输入用户名'));
    } else {
        callback();
    }
}

const validatePass = (rule, value, callback) => {
    if (!value) {
        callback(new Error('请输入密码'));
    } else {
        callback();
    }
}
//表单校验
const rules = reactive({
    userName: [{
        validator: validateUser, trigger: ['blur', 'change'], required: true, message: '请输入用户名'
    }],
    passWord: [{
        validator: validatePass, trigger: ['blur', 'change'], required: true, message: '请输入密码'
    }]

})
//=============================
// 实现表单提交校验
const submitForm = async () => {
    console.log('表单提交开始，formType:', formType.value);
    console.log('ruleFormRef:', ruleFormRef);
    console.log('ruleFormRef.value:', ruleFormRef.value);
    
    const formEl = ruleFormRef.value;
    
    if (!formEl) {
        console.error('formEl不存在，ruleFormRef状态:', {
            ref: ruleFormRef,
            hasValue: ruleFormRef !== undefined,
            valueType: typeof ruleFormRef,
            valueIsNull: ruleFormRef === null
        });
        ElMessage.error('表单引用错误，请刷新页面重试');
        return;
    }
    
    console.log('执行表单验证...');
    console.log('formEl类型:', typeof formEl);
    console.log('formEl是否有validate方法:', typeof formEl.validate);
    
    try {
        const valid = await formEl.validate();
        console.log('表单验证结果:', valid);
        
        if (valid) {
            //注册页面
            if(formType.value === 0){
                console.log('执行注册逻辑');
                // 确保有邮箱字段
                if (!form.email) {
                    // 使用用户名作为默认邮箱
                    form.email = `${form.userName}@example.com`
                }
                
                console.log('提交的注册数据:', form);
                
                try {
                    const res = await userAuthentication(form);
                    console.log('注册成功响应:', res)
                    ElMessage.success('注册成功')
                    formType.value = 1; // 切换到登录页面
                } catch (error) {
                    console.error('注册失败错误:', error)
                    const errorMessage = error.response?.data?.error || error.message || '未知错误'
                    ElMessage.error('注册失败：' + errorMessage)
                }
            } else {
                //登录页面
                console.log('执行登录逻辑');
                console.log('提交的登录数据:', form);
                
                try {
                    const res = await login(form);
                    console.log('登录成功响应:', res)
                    ElMessage.success('登录成功')
                    
                    //使用store管理用户登录状态
                    try {
                        const { token, user } = res.data.data
                        console.log('登录成功，存储token和用户信息:', token, user);
                        userStore.login(token, user)
                        
                        // 检查是否有重定向参数
                        const redirectPath = route.query.redirect || '/'
                        
                        //跳转到相应页面
                        setTimeout(() => {
                            router.push(redirectPath)
                        }, 1000)
                    } catch (dataError) {
                        console.error('处理登录数据失败:', dataError)
                        ElMessage.error('登录数据处理失败')
                    }
                } catch (error) {
                    console.error('登录失败错误:', error)
                    const errorMessage = error.response?.data?.error || error.message || '未知错误'
                    ElMessage.error('登录失败：' + errorMessage)
                }
            }
        } else {
            console.log('表单验证失败!', fields);
            ElMessage.warning('请检查表单输入')
        }
    } catch (validateError) {
        console.error('表单验证过程中发生错误:', validateError);
        ElMessage.error('表单验证失败')
    }
}
</script>

<style scoped>
* {
    margin: 0;
    padding: 0;
}

.body {
    position: relative!important;
    /* overflow: hidden; */
    width: 100%;
    height: 100vh;
    /* background-color: #706fd3; */
}


.login-warp {
    margin-top: 5%;
    box-sizing: border-box;
    top: 0;
    position: absolute;
    width: 60%;
    height: 500px;
    display: flex;
    margin-left: -30%;
}

.login-left {
    width: 40%;
}

.login-img {
    width: 50%;
    height: 100%;
}

.login-img img {
    z-index: 10;
    width: 380px;
    height: 500px;
}

.login-right {
    margin-left: 5px;
    z-index: 10;
    width: 60%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    background: rgba(235, 146, 238, 0.65);
    /* box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37); */
    backdrop-filter: blur(3.5px);
    -webkit-backdrop-filter: blur(3.5px);
    border: 1px solid rgba(255, 255, 255, 0.18);
}

.login-title {
    position: absolute;
    top: 15%;
    font-size: 35px;
    font-weight: 500;
    color: #f7f1e3;
    font-family: 'Trebuchet MS', 'Lucida Sans Unicode', 'Lucida Grande', 'Lucida Sans', Arial, sans-serif;
}

.label-style {
    display: flex;
    font-size: 15px;
    width: 100%;
    justify-content: center;
    align-items: center;
}

.label-style .el-input {
    margin-bottom: 5%;
}

.el-link {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 150px;
    margin-left: 55%;
    margin-top: 5%;
    font-size: 20px;
}

.el-button {
    margin-top: -5%;
}

.valid-code {
    width: 100%;
}

.login-btn {
    margin-top: 2%;
    width: 100px;
}

.el-form-item__error {
    display: block !important;
    position: static !important;
    margin-top: 2px;
}
</style>