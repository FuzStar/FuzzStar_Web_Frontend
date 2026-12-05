<script setup lang="ts">
import type { AdminGrant, AdminRole } from '~/types/api'
import { useAdmin } from '~/composables/useAdmin'
import { permissionLabel } from '~/utils/format'

definePageMeta({ layout: 'admin' })

const admin = useAdmin()
const toast = useToast()
const roles = ref<AdminRole[]>([])
const grants = ref<AdminGrant[]>([])
const queryUser = ref(0)
const loading = ref(false)
const busy = ref(false)

const assignOpen = ref(false)
const assignForm = reactive({ userId: 0, roleCode: 'moderator', scopeType: 0, scopeId: 0 })

async function loadRoles() {
  loading.value = true
  try {
    roles.value = await admin.call<AdminRole[]>('/api/admin/roles')
    if (!assignForm.roleCode && roles.value.length) assignForm.roleCode = roles.value[0].code
  } catch (error) {
    toast.add({ title: '角色列表加载失败', description: (error as Error).message, color: 'error' })
  } finally {
    loading.value = false
  }
}

async function loadGrants() {
  if (!queryUser.value) return
  try {
    grants.value = await admin.call<AdminGrant[]>(`/api/admin/roles/users/${queryUser.value}`)
  } catch (error) {
    toast.add({ title: '授权查询失败', description: (error as Error).message, color: 'error' })
  }
}

async function assign() {
  busy.value = true
  try {
    await admin.call('/api/admin/roles/assign', 'POST', { ...assignForm })
    toast.add({ title: '角色已授予', color: 'success' })
    assignOpen.value = false
    queryUser.value = assignForm.userId
    await loadGrants()
  } catch (error) {
    toast.add({ title: '授权失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

async function revoke(grant: AdminGrant) {
  busy.value = true
  try {
    await admin.call('/api/admin/roles/revoke', 'POST', {
      userId: queryUser.value,
      roleCode: grant.roleCode,
      scopeType: grant.scopeType,
      scopeId: grant.scopeId
    })
    grants.value = grants.value.filter(g => g.id !== grant.id)
    toast.add({ title: '授权已撤销', color: 'success' })
  } catch (error) {
    toast.add({ title: '撤销失败', description: (error as Error).message, color: 'error' })
  } finally {
    busy.value = false
  }
}

function openAssign() {
  assignForm.userId = queryUser.value || 0
  assignForm.roleCode = roles.value.find(r => r.code === 'moderator')?.code || roles.value[0]?.code || 'moderator'
  assignForm.scopeType = 0
  assignForm.scopeId = 0
  assignOpen.value = true
}

onMounted(async () => {
  await loadRoles()
  await admin.loadConsole(true)
})
</script>

<template>
  <div>
    <AdminPageHeader
      eyebrow="ACCESS / 角色授权"
      title="角色授权"
      description="操作级权限点由角色承载；全局授权覆盖所有版区，版区授权只在指定作用域生效。"
    >
      <template #actions>
        <UButton size="sm" variant="outline" color="neutral" :loading="loading" @click="loadRoles">刷新</UButton>
        <UButton size="sm" @click="openAssign"><UIcon name="i-lucide-plus" class="h-3.5 w-3.5" />授予角色</UButton>
      </template>
    </AdminPageHeader>

    <div class="space-y-5">
      <AdminPanel class="admin-panel--flush">
        <template #header><div class="eyebrow">ROLES · {{ roles.length }}</div></template>
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead><tr><th>角色</th><th>权限点</th><th>内置</th></tr></thead>
            <tbody>
              <tr v-for="role in roles" :key="role.id">
                <td>
                  <div class="text-[12px] font-medium">{{ role.name }}</div>
                  <div class="font-mono text-[9px] muted">{{ role.code }}</div>
                </td>
                <td>
                  <div class="flex max-w-[560px] flex-wrap gap-1">
                    <span v-for="p in role.permissions" :key="p" class="chip !py-0.5 !text-[9px]">{{ permissionLabel(p) }}</span>
                  </div>
                </td>
                <td class="text-[10px] muted">{{ role.builtin ? '是' : '否' }}</td>
              </tr>
              <tr v-if="!roles.length"><td colspan="3" class="py-14 text-center text-[11px] muted">暂无角色。</td></tr>
            </tbody>
          </table>
        </div>
      </AdminPanel>

      <AdminPanel class="admin-panel--flush">
        <template #header>
          <div class="admin-toolbar w-full">
            <div class="eyebrow">GRANTS / 用户授权</div>
            <input v-model.number="queryUser" type="number" class="admin-form-input ml-auto !w-44" placeholder="输入用户 ID">
            <UButton size="xs" variant="outline" color="neutral" @click="loadGrants">查询</UButton>
          </div>
        </template>
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead><tr><th>角色</th><th>作用域</th><th>授予时间</th><th class="text-right">操作</th></tr></thead>
            <tbody>
              <tr v-for="g in grants" :key="g.id">
                <td><span class="chip chip--violet">{{ g.roleCode }}</span><span class="ml-2 text-[10px] muted">{{ g.roleName }}</span></td>
                <td class="text-[10px] muted">{{ g.scopeType === 0 ? '全局' : `版区 ${g.scopeId}` }}</td>
                <td class="text-[10px] muted">{{ g.grantedAt || '—' }}</td>
                <td class="text-right">
                  <UButton size="xs" variant="ghost" color="error" :loading="busy" @click="revoke(g)">撤销</UButton>
                </td>
              </tr>
              <tr v-if="!grants.length"><td colspan="4" class="py-14 text-center text-[11px] muted">输入用户 ID 查询其授权记录。</td></tr>
            </tbody>
          </table>
        </div>
      </AdminPanel>
    </div>

    <UModal v-model:open="assignOpen" title="授予角色" description="授予后用户重新签发令牌即可获得新权限">
      <template #body>
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="admin-form-label">用户 ID</label>
            <input v-model.number="assignForm.userId" type="number" class="admin-form-input">
          </div>
          <div>
            <label class="admin-form-label">角色</label>
            <select v-model="assignForm.roleCode" class="admin-form-select">
              <option v-for="r in roles" :key="r.code" :value="r.code">{{ r.name }} · {{ r.code }}</option>
            </select>
          </div>
          <div>
            <label class="admin-form-label">作用域</label>
            <select v-model.number="assignForm.scopeType" class="admin-form-select">
              <option :value="0">全局</option>
              <option :value="1">版区</option>
            </select>
          </div>
          <div>
            <label class="admin-form-label">版区 ID</label>
            <input v-model.number="assignForm.scopeId" type="number" class="admin-form-input" :disabled="assignForm.scopeType === 0">
          </div>
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton variant="ghost" color="neutral" @click="assignOpen = false">取消</UButton>
          <UButton :loading="busy" @click="assign">确认授予</UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>
