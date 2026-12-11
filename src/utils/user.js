import { reactive } from 'vue'

export const userState = reactive({
  username: localStorage.getItem('username') || '',
  nickname: localStorage.getItem('nickname') || '',
  role: localStorage.getItem('role') || '平台管理员'
})

export function setUser({ username, nickname, role }) {
  userState.username = username
  userState.nickname = nickname
  if (role) userState.role = role
  localStorage.setItem('username', username)
  localStorage.setItem('nickname', nickname)
  localStorage.setItem('role', userState.role)
}

export function setNickname(nickname) {
  userState.nickname = nickname
  localStorage.setItem('nickname', nickname)
}

export function clearUser() {
  userState.username = ''
  userState.nickname = ''
  userState.role = '平台管理员'
  localStorage.removeItem('username')
  localStorage.removeItem('nickname')
  localStorage.removeItem('role')
}
