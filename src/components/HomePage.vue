
<template>
<main class="flex-grow bg-gray-800 text-white p-6">
    <div class="container mx-auto">
        <h2 class="text-3xl mb-4">Popular Movies</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="bg-gray-900 p-4 rounded" v-for="movie in movies" :key="movie.id" @click="goToDetail(movie.id)">
                <img :src="'https://image.tmdb.org/t/p/w500'+movie.poster_path" :alt="movie.title" class="w-full h-60 object-cover rounded mb-2"/>
                <h3  class="text-lg">{{ movie.title }}</h3>
            </div>
        </div>
    </div>
</main>

</template>


<script setup>



</script>