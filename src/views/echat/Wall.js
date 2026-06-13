import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import scrollToElementVertically from '../../ui_core/scrollToElementVertically';
import Conversation from './Conversation';
import WallPost from './WallPost';
import Alignment from '../../enums/Alignment';
import './Wall.scss';
export default class Wall extends Conversation{
	constructor({model}){
		super({
			model, 
			latestAtBottomElseTop:false, 
			useButtonBar:true, 
			createMessageGroup:(params)=>new WallPost({...params, scrollToElement:this._scrollToElement}),
			placeholder:'Type post here...'
		});
		this._scrollToElement = this._scrollToElement.bind(this);
		this._element.classList.add('wall'); 
		this.dispose = this.dispose.bind(this);
		model.addEventListener('dispose', this.dispose);
		PropertyBindingFactory.standard(this, model, 'visible', 
			(value)=>_addElseRemoveClass(value, 'visible', this._element));
	}
	dispose(){
		super.dispose();
		this._element.parentNode?.removeChild(this._element);
	}
	_scrollToElement(element){
		setTimeout(()=>{
			scrollToElementVertically({
				scrollingElement:this._messages.entriesElement, 
				element,
				alignment:Alignment.Middle
			});
			this._messages.updateScrollbar();
		}, 0);
	}
}