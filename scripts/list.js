function getParam(name) {
    var params = new URLSearchParams(window.location.search);
    return params.get(name) || '';
}


Vue.createApp({
    data: function() {
        return {
            categoryId: getParam('category'),
            subId: getParam('sub'),
            pageTitle: 'Blog List',
            articles: [],
            subs: [],
            showArticles: false,
            showSubs: false,
            breadcrumb: []
        };
    },
    mounted: function() {
        var self = this;
        fetch('../posts/index.json')
            .then(function(res) { return res.json(); })
            .then(function(data) {
                var cat = (data.categories || []).find(function(c) { return c.id === self.categoryId; });
                if (!cat) {
                    self.pageTitle = '未找到';
                    return;
                }

                // Sub-folder view
                if (self.subId) {
                    var sub = (cat.subs || []).find(function(s) { return s.id === self.subId; });
                    if (sub) {
                        self.pageTitle = sub.label;
                        self.articles = self.decorate(sub.articles || []);
                        self.showArticles = true;
                        self.breadcrumb = [
                            { label: '首页', link: '../index.html' },
                            { label: cat.label, link: './list.html?category=' + encodeURIComponent(cat.id) },
                            { label: sub.label }
                        ];
                    }
                    return;
                }

                // Category view
                self.pageTitle = cat.label;
                self.breadcrumb = [
                    { label: '首页', link: '../index.html' },
                    { label: cat.label }
                ];
                if (cat.type === 'folder' && cat.subs && cat.subs.length > 0) {
                    self.subs = cat.subs;
                    self.showSubs = true;
                } else {
                    self.articles = self.decorate(cat.articles || []);
                    self.showArticles = true;
                }
            })
            .catch(function(err) {
                console.error(err);
                self.pageTitle = '加载失败';
            });
    },
    methods: {
        freshMark: function(a) {
            var RECENT_MS = 7 * 24 * 3600 * 1000;  // 近 7 天
            var now = Date.now();
            var created = Date.parse(a.date || '');
            var updated = Date.parse(a.updated || '');
            if (!isNaN(created) && now - created < RECENT_MS) return 'new';
            if (!isNaN(updated) && now - updated < RECENT_MS) return 'updated';
            return '';
        },
        decorate: function(list) {
            var self = this;
            return list.map(function(a) {
                return { ...a, readTime: a.readTime || 1, fresh: self.freshMark(a) };
            });
        },
        goArticle: function(article) {
            window.location.href = './blog.html?post=' + encodeURIComponent(article.path);
        },
        goSub: function(sub) {
            window.location.href = './list.html?category=' + encodeURIComponent(this.categoryId) + '&sub=' + encodeURIComponent(sub.id);
        }
    }
}).mount('#blogs');

Vue.createApp({
    data() {
        return {
            menuOpen: false
        };
    },
    mounted() {
        var self = this;
        document.addEventListener('click', function(e) {
            var header = document.getElementById('header');
            if (header && !header.contains(e.target)) {
                self.menuOpen = false;
            }
        });
    },
    methods: {
        home() { window.location.href = '../index.html'; },
        list() { window.location.href = './list.html'; },
        hollowKnight() { window.location.href = './hollow_knight.html'; },
        github() { window.location.href = 'https://github.com/weirdsnap'; },
        toggleMenu() { this.menuOpen = !this.menuOpen; }
    }
}).mount('#header');
