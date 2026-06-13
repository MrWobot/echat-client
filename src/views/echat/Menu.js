import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import _createImageTextButton from '../../ui_core/_createImageTextButton';
import _createImageHoverButton from '../../ui_core/_createImageHoverButton';
import getAbsoluteRectangle from '../../ui_core/getAbsoluteRectangle';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import _createImageHoverNotificationToggleButton from '../../components/_createImageHoverNotificationToggleButton';
import _createImageHoverNotificationButton from '../../components/_createImageHoverNotificationButton';
import _menuToggleButton from './_menuToggleButton';
import Button from '../../tippler_ui/Button';
import MenuDropDown from './MenuDropDown';
import RoomDropDownMenu from './RoomDropDownMenu';
import MultimediaToken from '../../multimedia/MultimediaToken';
import MultimediaSubType from '../../enums/MultimediaSubType';
import './Menu.scss';
export default class Menu{
	constructor({model}){
		const disposes = [];
		this._disposes = disposes;
		this.addHeaderChildElements = this.addHeaderChildElements.bind(this);
		this.removeHeaderChildElements = this.removeHeaderChildElements.bind(this);
		/*this._specificMenuVisibleChanged = this._specificMenuVisibleChanged.bind(this);*/
		this._contextInfoChanged = this._contextInfoChanged.bind(this);
		this.dispose = this.dispose.bind(this);
		this._element = E.div('menu');
		
		this._contextInfoElement = E.div('context-info');                         
		this._titleElement = E.div('title');    
		this._titleExtraInfoElement = E.div('title-extra-info');                  
		this._pictureWrapperElement = E.div('picture-wrapper');                         
		this._pictureImgElement = E.img('picture');
		this._contextInfoElement.appendChild(this._pictureWrapperElement);
		this._pictureWrapperElement.appendChild(this._pictureImgElement);
		this._contextInfoElement.appendChild(this._titleElement);
		this._contextInfoElement.appendChild(this._titleExtraInfoElement);
		this._contextInfoElement.addEventListener('click', ()=>{
			const c = model.contextInfo?.clicked;
			if(!c)return;
			const rect = getAbsoluteRectangle(this._contextInfoElement); 
			c([rect.l, rect.t+rect.h]);
		});		
		this._injectedElement = E.div('injected');
		this._overflowingLHSElement = E.div('overflowing');
		this._overflowingLHSElement.classList.add('lhs');
		this._overflowingElement = E.div('overflowing');
		this._overflowingElement.appendChild(E.div('overflow-suddenly-ensurer'));
		this._overflowingElement.classList.add('rhs');
		const buttonsOutRoomDropDown = {};
		[
			{img:i('Pms'), imgActive:i('PmsHover'), classNameSuffix:'pms', 
				method:model.showPms,
				imgHasNotification:i('PmsNotification'), 
				propertyNameHasNotification:'hasPmsNotifications'},
			{img:i('Servers'), imgActive:i('ServersHover'), classNameSuffix:'chat', 
				method:model.showChatServers},
			{img:i('Hash'), imgActive:i('HashHover'), classNameSuffix:'hash-tags-search', 
				propertyNameToggled:'hashTagSearchExpanded', model},
			{img:i('Mention'), imgActive:i('MentionHover'), classNameSuffix:'mentions', 
				propertyNameToggled:'mentionsExpanded', 
				imgHasNotification:i('MentionNotification'), 
				propertyNameHasNotification:'hasMentionsNotifications'
			},
			{img:i('DownArrow2'), imgHover:i('DownArrowHover'), imgActive:i('UpArrow2'), 
				imgActiveHover:i('UpArrowHover'), classNameSuffix:'room-menu', 
				className:['drop-down-button'], 
				propertyNameToggled:'roomDropdownVisible', afterName:true,
				buttonOuts:buttonsOutRoomDropDown, includePosition:true},
			{img:i('PinnedFaded'), imgActive:i('Pinned'), classNameSuffix:'pin', 
				propertyNameToggled:'roomPinned', afterName:true},
			{img:i('Calendar'), imgActive:i('CalendarHover'), classNameSuffix:'wall', 
				method:model.showCalendar},
			{img:i('Wall'), imgActive:i('WallHover'), classNameSuffix:'wall', 
				method:model.showMyWall},
			{img:i('Chat'), imgActive:i('ChatHover'), classNameSuffix:'chat', 
				method:model.showChat},
			{img:i('Nearby'), imgActive:i('NearbyHover'), classNameSuffix:'nearby', 
				method:model.showNearby},
		]
		.forEach(({afterName, img, imgActive, imgHover, imgActiveHover, className, classNameSuffix, 
				method, propertyNameToggled, includePosition,
				imgHasNotification, propertyNameHasNotification})=>{
			const appendTo = afterName?this._overflowingLHSElement:this._overflowingElement;
			if(propertyNameToggled){
				const button =  _menuToggleButton({
					disposes, 
					img, 
					imgHover, 
					imgActive, 
					imgActiveHover,
					imgHasNotification, 
					includePosition,
					className:[`button-${classNameSuffix}`, 'menu-button', 'injected'],
					me:this, 
					model, 
					propertyNameToggled:propertyNameToggled?propertyNameToggled:'menuExpanded', 
					propertyNameHasNotification
				});
				if(className)
					button.classList.add(className);
				appendTo.appendChild(button);
			}
			else
			{
				const button = propertyNameHasNotification
					?_createImageHoverNotificationButton(
						img, imgActive, imgHasNotification,
						this, model, propertyNameHasNotification, classNameSuffix+'-button', 
						method, disposes, true)
					:_createImageHoverButton(img, imgActive, classNameSuffix+'-button', 
						method, disposes, true);
				button.classList.add('shortcut-button');
				appendTo.appendChild(button);
			}
		});
		/*this._headingElement = E.div('heading');*/
		/*
		this._specificMenuWrapperElement = E.div('specific-menu-wrapper');
		this._buttonHome = _createImageTextButton({imgSrc:i('Home'), className:'home-button',
			callback:model.home, disposes, text:'Home'});
			*/
		const dropdownButtonElement = _createImageHoverNotificationToggleButton({
			disposes, 
			img:i('DownArrow'), 
			imgHover:i('DownArrowHover'), 
			imgActive:i('UpArrow'), 
			imgActiveHover:i('UpArrowHover'), 
			imgHasNotification:i('DownArrowNotification'),
			imgHasNotificationActive:i('UpArrowNotification'), 
			className:'drop-down-button',
			me:this, 
			model, 
			propertyNameToggled:'dropDownVisible', 
			propertyNameHasNotification:'hasNotifications',
			includePosition:false,
			useMouseDown:false
		});
		/*this._element.appendChild(this._headingElement);
		this._headingElement.appendChild(this._buttonHome);*/
		this._element.appendChild(this._injectedElement);
		this._element.appendChild(this._contextInfoElement);
		this._element.appendChild(this._overflowingLHSElement);
		this._element.appendChild(this._overflowingElement);
		this._element.appendChild(dropdownButtonElement);
		//this._element.appendChild(this._specificMenuWrapperElement);
		this._dropDown = new MenuDropDown({model, noClickOffOns:[dropdownButtonElement]});
		this._roomDropDownMenu = new RoomDropDownMenu({
			model, noClickOffOns:buttonsOutRoomDropDown.buttons
		});
		this._element.appendChild(this._dropDown.element);
		this._element.appendChild(this._roomDropDownMenu.element);
		PropertyBindingFactory.standard(this, model, 'contextInfo', this._contextInfoChanged);
		//PropertyBindingFactory.standard(this, model, 'specificMenuVisible', this._specificMenuVisibleChanged);
	}
	get element(){
		return this._element;
	}
	addHeaderChildElements(children){
		children.forEach(e=>
			this._injectedElement.appendChild(e));
	}
	removeHeaderChildElements(children){
		children.forEach(e=>
			this._injectedElement.removeChild(e));
	}
	_contextInfoChanged(value){
		const {title, titleExtraInfo, picture, clicked}=value||{};
		_addElseRemoveClass(clicked?true:false, 'clickable', this._contextInfoElement);
		this._titleElement.textContent = title?title:'';
		if(picture){
			this._pictureImgElement.src = MultimediaToken.fromString(picture).getUrl(MultimediaSubType.Thumbnail);
			this._pictureWrapperElement.classList.add('has-picture');
		}
		else{
			this._pictureImgElement.src = null;
			this._pictureWrapperElement.classList.remove('has-picture');
		}
		this._titleExtraInfoElement.textContent= titleExtraInfo?titleExtraInfo:'';
	}/*
	_specificMenuVisibleChanged(value){
		_addElseRemoveClass(value, 'visible', this._specificMenuWrapperElement); 
	}*/
	
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
		this._dropDown.dispose();
		this._roomDropDownMenu.dispose();
	}
}