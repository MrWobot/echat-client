import isNullOrUndefined from '../../core/isNullOrUndefined';
import E from '../../ui_core/E';
import i from '../../ui_core/i';
import RichTextParser from '../../ui_core/RichTextParser';
import MessageChangeType from '../../enums/MessageChangeType';
import Reactions from './Reactions';
import Picture from '../multimedia/Picture';
import Video from '../multimedia/Video';
import MultimediaType from '../../enums/MultimediaType';
import MessageV2ContentType from '../../enums/MessageV2ContentType';
import './Message.css';
import './Content.css';
export default function HashTagSearchMenuMessageEntry({message, context}){
	const self = this;
	const disposes= (self._disposes = []);
	const element = (self.element = E.div('message'));
	const contentElement = E.div('content');
	element.appendChild(contentElement);
	if(message.version<2){
		contentElement.textContent = message.content;
		return;
	}
	try{
		const unpackagedContent = RichTextParser.unpackageContent(message);/*
		const {tagInterestedIn} = context;
		if(!isNullOrUndefined(tagInterestedIn)&&
			!isNullOrUndefined(unpackagedContent)
			&&unpackagedContent.version==2){
			let indexOfHashTag = unpackagedContent.content.entries.findIndex(e=>(e.type===MessageV2ContentType.HashTag)
				&&(e.tag===tagInterestedIn));
			console.log('indexOfHashTag is: '+indexOfHashTag);
		}*/
		RichTextParser.fromUnpackagedContentToElements({
			element:contentElement, 
			unpackagedContent,
			disposes, setUneditable:true
		});
	}
	catch(err){
		console.error(err);
	}
	const handleClickedMessage = ()=>context.clickedMessage(message);
	self.dispose=()=>{
		disposes.forEach(d=>d());
		element.parentNode?.removeChild(element);
		element.removeEventListener('click', handleClickedMessage);
	};
	element.addEventListener('click', handleClickedMessage);
}