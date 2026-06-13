import E from '../../ui_core/E';
import i from '../../ui_core/i';
import RichTextParser from '../../ui_core/RichTextParser';
import _loadMultimediaImage from '../_loadMultimediaImage';
export default function buildReplyTo({disposes, model}){
	const element = E.div('reply-to');
	const iconElement = E.img('icon');
	iconElement.src = i('ReplyRight').src;
	const avatarElement = E.img('avatar');
	const usernameElement = E.span('username');
	const contentElement = E.div('content');
	const ellipsisElement = E.span('ellipsis');
	ellipsisElement.textContent='...';
	[iconElement, avatarElement, usernameElement,
		contentElement, ellipsisElement]
		.forEach(e=>element.appendChild(e));
	const unpackagedContent = RichTextParser.unpackageContent({
		content:model.content, version:model.version
	});
	var entries;
	if(unpackagedContent&&(entries = unpackagedContent.content.entries)){
		unpackagedContent.content.entries = entries.slice(0, 4);
		RichTextParser.
			fromUnpackagedContentToElements({
				element:contentElement, unpackagedContent, disposes
		});
		setTimeout(()=>{
			if(contentElement.offsetHeight<contentElement.scrollHeight){
				element.classList.add('overflowing');
			}
		});
	}
	let disposeCurrentAvatarLoad;
	model.userProfileSummary.whenLoaded().then(()=>{
		const {username, mainPicture}=model.userProfileSummary;
		usernameElement.textContent = username;
		if(mainPicture){
			if(disposeCurrentAvatarLoad)disposeCurrentAvatarLoad();
			disposeCurrentAvatarLoad = _loadMultimediaImage(avatarElement, mainPicture);
			element.classList.add('has-avatar');
		}
	}).catch(console.error);
		/*
	RichTextParser.fromContentToElements({
		element:contentElement, 
		content:model.content,
		version:model.version,
		disposes
	});*/
	const handleClick = ()=>model.onClick(model.id);
	element.addEventListener('click', handleClick);
	disposes.push(()=>element.removeEventListener('click', handleClick));
	disposes.push(()=>{
		if(disposeCurrentAvatarLoad)disposeCurrentAvatarLoad();
	});
	return element;
}