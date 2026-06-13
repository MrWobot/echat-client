import isNullOrUndefined from '../../core/isNullOrUndefined';
import E from '../../ui_core/E';
import i from '../../ui_core/i';
import RichTextParser from '../../ui_core/RichTextParser';
import MessageChangeType from '../../enums/MessageChangeType';
import Reactions from './Reactions';
import Picture from '../multimedia/Picture';
import Video from '../multimedia/Video';
import MultimediaType from '../../enums/MultimediaType';
import './Message.css';
import './Content.css';
export default function MessageBasic({self, model, callbackChanged}){
	if(!self)self = this;
	const disposes= (self._disposes = []);
	const element = (self.element = E.div('message'));
	//element.tabIndex=0;
	const contentElement = E.div('content');
	self.contentElement = contentElement;
	element.appendChild(contentElement);
	const {hoveringChanged} = model;
	if(hoveringChanged){
		const onMouseEnter = ()=>hoveringChanged({view:self, isHovering:true});
		element.addEventListener('mouseenter', onMouseEnter);
		element.addEventListener('focus', onMouseEnter);
		disposes.push(()=>element.removeEventListener('mouseenter', onMouseEnter));
		const onMouseLeave = ()=>hoveringChanged({view:self, isHovering:false});
		element.addEventListener('mouseleave', onMouseLeave);
		disposes.push(()=>element.removeEventListener('mouseleave', onMouseLeave));
	}
	const handleContentChanged = ()=>{	
		if(model.version<2){
			contentElement.textContent = model.content;
			return;
		}
		try{
			contentElement.innerHTML = null;
			RichTextParser.fromContentToElements({
				element:contentElement, 
				content:model.content,
				version:model.version,
				disposes,
				callbackChanged,
				callbackClickedMention:model.showUserInfo,
				callbackClickedHashTag:()=>{
					console.log('clicked HashTag');
				}
			});
		}
		catch(err){
			console.error(err);
		}
	};
	self._handleChanged = (params)=>{
		const changeType = params.changeType;
		if(changeType&MessageChangeType.Content){
			handleContentChanged();
			return;
		}
	};
	self.dispose=()=>{
		disposes.forEach(d=>d());
		element.parentNode?.removeChild(element);
	};
	disposes.push(model.addEventListener('dispose', ()=>self.dispose()));
	disposes.push(model.addEventListener('changed', (params)=>self._handleChanged(params)));
	handleContentChanged();
}