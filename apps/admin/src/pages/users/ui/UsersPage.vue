<script setup lang="ts">
import { useAdminUsersQuery } from '@/entities/user'

const { data, isPending, isError, error } = useAdminUsersQuery()
</script>

<template>
    <section>
        <h1 class="title">Пользователи</h1>
        <p class="subtitle">Список пользователей и их лайкнутые статьи</p>

        <p
            v-if="isPending"
            class="status">
            Загрузка...
        </p>

        <p
            v-else-if="isError"
            class="status status--error">
            {{ error?.message ?? 'Не удалось загрузить пользователей' }}
        </p>

        <p
            v-else-if="!data?.items.length"
            class="status">
            Пользователей нет
        </p>

        <div
            v-else
            class="list">
            <article
                v-for="user in data.items"
                :key="user.id"
                class="card">
                <div class="card-header">
                    <div>
                        <h2 class="name">{{ user.name }}</h2>
                        <p class="email">{{ user.email }}</p>
                    </div>
                    <span
                        class="role"
                        :class="`role--${user.role}`">
                        {{ user.role }}
                    </span>
                </div>

                <div class="likes">
                    <h3 class="likes-title">Лайкнутые статьи</h3>
                    <p
                        v-if="!user.likedArticles.length"
                        class="likes-empty">
                        Нет лайков
                    </p>
                    <ul
                        v-else
                        class="likes-list">
                        <li
                            v-for="article in user.likedArticles"
                            :key="article.id">
                            {{ article.title }}
                            <span class="meta">({{ article.category }})</span>
                        </li>
                    </ul>
                </div>
            </article>
        </div>
    </section>
</template>

<style scoped>
.title {
    margin: 0 0 0.25rem;
    font-size: 1.75rem;
}

.subtitle {
    margin: 0 0 1.5rem;
    color: #6b7280;
}

.status {
    color: #6b7280;
}

.status--error {
    color: #dc2626;
}

.list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.card {
    padding: 1.25rem;
    background: #fff;
    border-radius: 0.5rem;
    box-shadow: 0 1px 3px rgb(0 0 0 / 10%);
}

.card-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1rem;
}

.name {
    margin: 0 0 0.25rem;
    font-size: 1.125rem;
}

.email {
    margin: 0;
    color: #6b7280;
    font-size: 0.875rem;
}

.role {
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    border-radius: 0.25rem;
}

.role--admin {
    color: #1d4ed8;
    background: #dbeafe;
}

.role--user {
    color: #374151;
    background: #f3f4f6;
}

.likes-title {
    margin: 0 0 0.5rem;
    font-size: 0.875rem;
    font-weight: 600;
}

.likes-empty {
    margin: 0;
    color: #9ca3af;
    font-size: 0.875rem;
}

.likes-list {
    margin: 0;
    padding-left: 1.25rem;
    color: #374151;
}

.meta {
    color: #9ca3af;
    font-size: 0.875rem;
}
</style>
