<template>
  <div>
    <h1 class="text-3xl font-bold text-black mb-5">ข้อมูล Users</h1>
    <div class="w-full text-white">
      <DataTable :value="users" tableStyle="min-width: 50rem">
        <Column field="userName" header="ชื่ผู้ใช้งาน" />
        <Column field="userFullName" header="ชื่อ" />
        <Column field="userEmail" header="อีเมล" />
        <Column field="createAt" header="วันที่สร้าง" />
      </DataTable>
    </div>
    <Divider class="w-full" />
    <div cls="w mt-5">
      <h1 class="text-2xl font-bold text-red-500">+เพิ่ม User</h1>

      
      <FloatLabel class="w-full mt-6">
        <InputText id="userName" v-model="user.userName" />
        <label for="userName">ชื่อผู้ใช้</label>
      </FloatLabel>
      <FloatLabel class="w-full mt-6">
        <InputPassword id="userPassword" v-model="user.userPassword" />
        <label for="over_label">รหัสผ่าน</label>
      </FloatLabel>

        <FloatLabel class="w-full mt-6">
        <InputText id="userFullName" v-model="user.userFullName" />
        <label for="userFullName">ชื่อ-นามสกุล</label>
      </FloatLabel>
        <FloatLabel class="w-full mt-6">
        <InputText id="userEmail" v-model="user.userEmail" />
        <label for="userEmail">อีเมล</label>
      </FloatLabel class="w-full mt-6">
    </div>
    <Button  class="mt-6 w-1/7" label="บันทึก" icon="fasfa-save" @click="insertUser"/>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import Swal from "sweetalert2"
let user = ref({});
let users = ref([]);

onMounted(async () => {
  await getAllUsers();
});

async function getAllUsers() {
  const response = await $fetch("/api/user", {
    method: "GET",
  });

  if (response.length > 0) {
    users.value = response;
    console.log("Users : ", response);
  }
}

 async function insertUser() {
    let response = await $fetch("/api/user",{
      method:"POST",
      body:user.value
    })

    if(response.status) {
Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  }
}).fire({
  icon: "success",
  title: "เพิ่มข้อมูลสำเร็จ"
});  
    getAllUsers(),
    user.value = {} 
   }
  }


</script>
