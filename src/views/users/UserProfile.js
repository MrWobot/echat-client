import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import E from '../../ui_core/E';
import isNullOrUndefined   from '../../core/isNullOrUndefined';
import isNotNullOrUndefined  from '../../core/isNotNullOrUndefined';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import ScrollBar from '../../components/ScrollBar';
import Blocker from '../../tippler_ui/Blocker';
import spinner1 from '../../components/spinners/spinner1';
import UserProfileShowing   from '../../enums/UserProfileShowing';
import UserProfile_Menu from './UserProfile_Menu';
import UserProfile_Info from './UserProfile_Info';
import UserProfile_Pictures from './UserProfile_Pictures';
import LayoutOptions from '../../enums/LayoutOptions';
import getSetCssClassFromValue from '../../ui_core/getSetCssClassFromValue';
import './UserProfile.scss';
export default class UserProfile{
	constructor({model}){
		this._showingChanged = this._showingChanged.bind(this);
		this._element = E.div('user-profile');
		this._element.classList.add(model.isMine?'mine':'other-users');
		this._element.classList.add(model.isEditing?'editing':'not-editing');
		const scrollerElement = E.div('scroller');
		const childElement = E.div('child');
		this._menu = new UserProfile_Menu({model});
		this._info = new UserProfile_Info({model});
		this._pictures = new UserProfile_Pictures({model});
		this._element.appendChild(this._menu.element);
		this._element.appendChild(scrollerElement);
		this._scrollBar = new ScrollBar({
			horizontalElseVertical:false, 
			elementBeingScrolled:childElement,
			positionedRelative:false
		});
		scrollerElement.appendChild(childElement);
		scrollerElement.appendChild(this._scrollBar.element);
		[this._info, this._pictures]
		.forEach(e=>childElement.appendChild(e.element));
		
		this._blocker = new Blocker({model, propertyNameBlocking:'busy'});
		this._element.appendChild(this._blocker.element);
		this._blocker.element.appendChild(spinner1());
		this._propertyBindingShowing = PropertyBindingFactory.standard(this, model, 'showing', this._showingChanged);
		PropertyBindingFactory.standard(this, model, 'busy', (busy)=>_addElseRemoveClass(busy, 'busy', this._element));
		let clearLayoutClass;
		const updateLayoutClass = 
			getSetCssClassFromValue(LayoutOptions.getCssClass, this._element);
		PropertyBindingFactory.standard(this, model, 'layout', (layout)=>{
			setTimeout(this._scrollBar.scrolledBySomethingOtherThanUser, 0);
			updateLayoutClass(layout);
		});
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._blocker.dispose();
		this._info?.dispose();
		this._pictures?.dispose();
		this.myBindings?.dispose();
	}
	_showingChanged(value){
		if(this._currentShowingClassName){
			this._element.classList.remove(this._currentShowingClassName);
		}
		if(isNullOrUndefined(value)){
			this._currentShowingClassName = null;
			return;
		}
		this._currentShowingClassName = UserProfileShowing.getClassName(value);
		this._element.classList.add(this._currentShowingClassName);
		switch(value){
			case UserProfileShowing.Pictures:
				this._pictures.showing();
			break;
		}
	}
}