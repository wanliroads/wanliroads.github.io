---
title: "用代理反而不能克隆GitHub的资源？"
pubDate: 2022-10-09T11:25:18.000Z
updatedDate: 2023-01-12T14:03:35.000Z
description: "今天想给博客换个主题，于是开始操作。 第一步获取主题资源就卡了。因为各类主题的资源基本都在Github上，而GitHub又是国外的网站，因此我就挂上了VPN。命令行输入 结果出bug了，几次都报错："
category: "技术"
tags:
  - "Hexo"
  - "代理（科学上网）"
  - "Git"
legacyId: "4034371785"
---

今天想给博客换个主题，于是开始操作。

第一步获取主题资源就卡了。因为各类主题的资源基本都在Github上，而GitHub又是国外的网站，因此我就挂上了VPN。命令行输入

```plaintext
git clone -b master https://github.com/jerryc127/hexo-theme-butterfly.git themes/butterfly
```

结果出bug了，几次都报错：

```sql
fatal: unable to access 'https://github.com/jerryc127/hexo-theme-butterfly.git/': OpenSSL SSL_read: Connection was reset, errno 10054
```

难崩，遇事不决，CSDN之。

看到了一些解决方案。

有这样说的：

![image1](/images/posts/2022-10-git-clone-proxy-fix/i1.png)

也有这样说的：

![image2](/images/posts/2022-10-git-clone-proxy-fix/i2.png)

这些方法我都试了试，没什么用。

到更新git的步骤，我发现更新git也获取不到网址了，觉得也许又是代理的问题。于是关了VPN，就一切正常了。

暂时想不通为什么开着VPN获取不到Github的资源，关了就可以。也许是端口问题？
