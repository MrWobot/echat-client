import BrowserType from '../enums/BrowserType';
import { browserName, CustomView, BrowserTypes } from 'react-device-detect';
export default class BrowserHelper{
	static getBrowserType(){
		return browserName;
	}
	static get isFacebook(){
		return BrowserHelper.getBrowserType()?.toLowerCase().indexOf('facebook')>=0;
	}
}