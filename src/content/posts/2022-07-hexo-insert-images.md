---
title: "如何在hexo的文章中插入图片"
pubDate: 2022-07-17T04:30:27.000Z
updatedDate: 2023-01-12T14:03:35.000Z
description: "一开始想的很简单，直接获取图片，然后paste到Typora上，在本地编辑的时候确实看着没问题。他的实际思路就是，把图片存储在C盘上Typora的数据文件夹中，然后可以本地读取到图片。"
category: "技术"
tags:
  - "Hexo"
legacyId: "1251656306"
---

一开始想的很简单，直接获取图片，然后paste到Typora上，在本地编辑的时候确实看着没问题。他的实际思路就是，把图片存储在C盘上Typora的数据文件夹中，然后可以本地读取到图片。

但是`hexo g`之后，在本地服务器上看，图片都显示不出来。

其实也挺正常的，博客在本地服务器的范围也就是yangyy这个文件夹，超出的范围是探索不到的，更不用说部署到云端了，更看不到了。

还是CSDN解决之，总结一下吧。

1.安装插件

`$ npm install hexo-asset-image --save `

2.更改站点配置文件（false改成true）

`post_asset_folder: true`

**这时候理论上就准备完成了**

3.hexo new ”example“

这时候就会在source/_posts文件夹下面产生对应的文章和对应的文件夹，把图片（比如image1.jpg）放到文件夹里面。

在文章中引用的格式：

`![图片描述](./example/image1.jpg)`

理论上这样就可以了，因为图片现在也在博客能检索到的范围之内了，但是试了一下还是不行。

4.打开/node_modules/hexo-asset-image/index.js，将内容更换为下面的代码

(不用仔细看代码，直接改就行)

```javascript
'use strict';
var cheerio = require('cheerio');

// http://stackoverflow.com/questions/14480345/how-to-get-the-nth-occurrence-in-a-string
function getPosition(str, m, i) {
  return str.split(m, i).join(m).length;
}

var version = String(hexo.version).split('.');
hexo.extend.filter.register('after_post_render', function(data){
  var config = hexo.config;
  if(config.post_asset_folder){
    	var link = data.permalink;
	if(version.length > 0 && Number(version[0]) == 3)
	   var beginPos = getPosition(link, '/', 1) + 1;
	else
	   var beginPos = getPosition(link, '/', 3) + 1;
	// In hexo 3.1.1, the permalink of "about" page is like ".../about/index.html".
	var endPos = link.lastIndexOf('/') + 1;
    link = link.substring(beginPos, endPos);

    var toprocess = ['excerpt', 'more', 'content'];
    for(var i = 0; i < toprocess.length; i++){
      var key = toprocess[i];
 
      var $ = cheerio.load(data[key], {
        ignoreWhitespace: false,
        xmlMode: false,
        lowerCaseTags: false,
        decodeEntities: false
      });

      $('img').each(function(){
		if ($(this).attr('src')){
			// For windows style path, we replace '\' to '/'.
			var src = $(this).attr('src').replace('\\', '/');
			if(!/http[s]*.*|\/\/.*/.test(src) &&
			   !/^\s*\//.test(src)) {
			  // For "about" page, the first part of "src" can't be removed.
			  // In addition, to support multi-level local directory.
			  var linkArray = link.split('/').filter(function(elem){
				return elem != '';
			  });
			  var srcArray = src.split('/').filter(function(elem){
				return elem != '' && elem != '.';
			  });
			  if(srcArray.length > 1)
				srcArray.shift();
			  src = srcArray.join('/');
			  $(this).attr('src', config.root + link + src);
			  console.info&&console.info("update link as:-->"+config.root + link + src);
			}
		}else{
			console.info&&console.info("no src attr, skipped...");
			console.info&&console.info($(this));
		}
      });
      data[key] = $.html();
    }
  }
});
```

这样就没问题了，最终能在博客上显示图片。**看看效果叭**。

![image](/images/posts/2022-07-hexo-insert-images/example.png)

以上。
